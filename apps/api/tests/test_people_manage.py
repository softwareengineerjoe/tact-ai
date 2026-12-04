"""Manual people management: duplicate detection and audit trail."""

import uuid

import pytest
from app.core.exceptions import ConflictError
from app.models.employee import Employee
from app.schemas.employee import EmployeeCreate, EmployeeUpdate
from app.security.permissions import Permission
from app.security.principal import Principal
from app.services.employee_service import EmployeeService

ORG = uuid.UUID("00000000-0000-0000-0000-0000000000a1")


class _Repo:
    def __init__(self, existing: Employee | None = None) -> None:
        self.existing = existing
        self.added: list[Employee] = []

    async def get_by_code(self, organization_id, code):  # type: ignore[no-untyped-def]
        e = self.existing
        return e if e and e.employee_code == code else None

    async def get_by_email(self, organization_id, email):  # type: ignore[no-untyped-def]
        e = self.existing
        return e if e and e.email.lower() == email.lower() else None

    async def get(self, organization_id, employee_id):  # type: ignore[no-untyped-def]
        return self.existing

    async def add(self, employee):  # type: ignore[no-untyped-def]
        employee.id = uuid.uuid4()
        self.added.append(employee)
        return employee


class _Audit:
    def __init__(self) -> None:
        self.actions: list[str] = []

    async def record(self, **kwargs):  # type: ignore[no-untyped-def]
        self.actions.append(kwargs["action"])


def _principal() -> Principal:
    return Principal(
        user_id=uuid.uuid4(),
        organization_id=ORG,
        roles=frozenset(),
        permissions=frozenset({Permission.PEOPLE_EDIT}),
    )


def _existing() -> Employee:
    e = Employee(
        id=uuid.uuid4(),
        organization_id=ORG,
        employee_code="EMP-1",
        display_name="Ada",
        email="ada@example.com",
    )
    e.version = 1
    return e


def _create(code: str = "EMP-2", email: str = "new@example.com") -> EmployeeCreate:
    return EmployeeCreate(employee_code=code, display_name="New Person", email=email)


@pytest.mark.asyncio
async def test_create_rejects_duplicate_code_with_conflict() -> None:
    service = EmployeeService(_Repo(_existing()))  # type: ignore[arg-type]
    with pytest.raises(ConflictError, match="employee ID"):
        await service.create_employee(_principal(), _create(code="EMP-1"))


@pytest.mark.asyncio
async def test_create_rejects_duplicate_email_case_insensitively() -> None:
    service = EmployeeService(_Repo(_existing()))  # type: ignore[arg-type]
    with pytest.raises(ConflictError, match="email"):
        await service.create_employee(_principal(), _create(email="ADA@example.com"))


@pytest.mark.asyncio
async def test_create_and_update_are_audited() -> None:
    audit = _Audit()
    repo = _Repo()
    service = EmployeeService(repo, audit)  # type: ignore[arg-type]
    created = await service.create_employee(_principal(), _create())
    created.version = 0
    repo.existing = created
    await service.update_employee(
        _principal(), created.id, EmployeeUpdate(job_title="Lead", version=created.version)
    )
    assert audit.actions == ["employee.created", "employee.updated"]


@pytest.mark.asyncio
async def test_list_departments_requires_people_view() -> None:
    from app.core.exceptions import PermissionDenied

    class _DeptRepo:
        async def list_departments(self, organization_id):  # type: ignore[no-untyped-def]
            return ["Design", "Engineering"]

    service = EmployeeService(_DeptRepo())  # type: ignore[arg-type]
    with pytest.raises(PermissionDenied):
        await service.list_departments(_principal())  # holds only people.edit
    viewer = Principal(
        user_id=uuid.uuid4(),
        organization_id=ORG,
        roles=frozenset(),
        permissions=frozenset({Permission.PEOPLE_VIEW}),
    )
    assert await service.list_departments(viewer) == ["Design", "Engineering"]


class _CaptureSession:
    """Records the SQL the repository builds (no database needed)."""

    def __init__(self) -> None:
        self.statements: list[str] = []

    def _capture(self, stmt):  # type: ignore[no-untyped-def]
        from sqlalchemy.dialects import postgresql

        self.statements.append(str(stmt.compile(dialect=postgresql.dialect())))

    async def scalars(self, stmt):  # type: ignore[no-untyped-def]
        self._capture(stmt)
        return []

    async def scalar(self, stmt):  # type: ignore[no-untyped-def]
        self._capture(stmt)
        return 0


@pytest.mark.asyncio
async def test_departments_query_is_org_scoped_distinct_and_sorted() -> None:
    from app.repositories.employee_repository import EmployeeRepository

    session = _CaptureSession()
    await EmployeeRepository(session).list_departments(ORG)  # type: ignore[arg-type]
    sql = session.statements[0]
    assert "organization_id" in sql and "DISTINCT" in sql
    assert "ORDER BY employees.department ASC" in sql


@pytest.mark.asyncio
async def test_search_matches_job_title() -> None:
    from app.repositories.employee_repository import EmployeeRepository

    session = _CaptureSession()
    await EmployeeRepository(session).list_page(  # type: ignore[arg-type]
        ORG, limit=10, offset=0, search="backend"
    )
    assert any("employees.job_title ILIKE" in sql for sql in session.statements)


def _order_sql(sort: str) -> str:
    from app.repositories.employee_repository import EmployeeRepository
    from sqlalchemy import select
    from sqlalchemy.dialects import postgresql

    stmt = select(Employee).order_by(*EmployeeRepository._order_by(sort))
    return str(stmt.compile(dialect=postgresql.dialect()))


@pytest.mark.parametrize(
    ("sort", "expected"),
    [
        ("name", "ORDER BY employees.display_name ASC, employees.id ASC"),
        ("-name", "ORDER BY employees.display_name DESC, employees.id ASC"),
        (
            "department",
            "ORDER BY employees.department ASC NULLS LAST, "
            "employees.display_name ASC, employees.id ASC",
        ),
        (
            "-department",
            "ORDER BY employees.department DESC NULLS LAST, "
            "employees.display_name ASC, employees.id ASC",
        ),
    ],
)
def test_sort_orders_with_nulls_last_and_stable_tiebreakers(sort: str, expected: str) -> None:
    assert expected in _order_sql(sort)


def test_unknown_sort_is_rejected_with_422() -> None:
    from app.api.v1.people import list_people
    from fastapi.routing import APIRoute
    from pydantic import TypeAdapter, ValidationError

    # The route declares ``sort`` as a Literal; FastAPI turns a miss into a 422.
    annotation = list_people.__annotations__["sort"]
    with pytest.raises(ValidationError):
        TypeAdapter(annotation).validate_python("display_name; drop table")
    assert APIRoute is not None


# --- CSV export ---


class _ExportRepo:
    def __init__(self, employees: list[Employee], total: int | None = None) -> None:
        self.employees = employees
        self.total = len(employees) if total is None else total
        self.calls: list[dict] = []  # type: ignore[type-arg]

    async def list_page(self, organization_id, **kwargs):  # type: ignore[no-untyped-def]
        self.calls.append({"organization_id": organization_id, **kwargs})
        return self.employees, self.total


def _exporter(*perms: Permission) -> Principal:
    return Principal(
        user_id=uuid.uuid4(),
        organization_id=ORG,
        roles=frozenset(),
        permissions=frozenset(perms),
    )


def _person(code: str, name: str, **kw) -> Employee:  # type: ignore[no-untyped-def]
    return Employee(
        id=uuid.uuid4(),
        organization_id=ORG,
        employee_code=code,
        display_name=name,
        email=f"{code.lower()}@example.com",
        employment_status=kw.pop("employment_status", "on_leave"),
        **kw,
    )


@pytest.mark.asyncio
async def test_export_requires_people_export_permission() -> None:
    from app.core.exceptions import PermissionDenied

    service = EmployeeService(_ExportRepo([]))  # type: ignore[arg-type]
    with pytest.raises(PermissionDenied):
        await service.export_csv(_exporter(Permission.PEOPLE_VIEW, Permission.PEOPLE_EDIT))


def test_only_admin_and_resource_manager_hold_people_export() -> None:
    from app.security.demo_roles import DEMO_ROLES

    holders = {k for k, r in DEMO_ROLES.items() if Permission.PEOPLE_EXPORT in r.permissions}
    assert holders == {"organization_admin", "resource_manager"}


@pytest.mark.asyncio
async def test_export_csv_shape_filters_and_filename() -> None:
    repo = _ExportRepo([_person("EMP-1", "Zoë Müller", department="R&D")])
    service = EmployeeService(repo)  # type: ignore[arg-type]
    content, filename, count = await service.export_csv(
        _exporter(Permission.PEOPLE_EXPORT),
        department="R&D",
        search="zo",
        employment_status="on_leave",
        sort="-department",
    )
    assert content.startswith(b"\xef\xbb\xbf")
    text = content.decode("utf-8-sig")
    lines = text.split("\r\n")
    assert lines[0] == ("Employee ID,Name,Email,Job title,Department,Primary role,Time zone,Status")
    assert lines[1] == "EMP-1,Zoë Müller,emp-1@example.com,,R&D,,,On leave"
    assert count == 1
    assert filename.endswith("-r-d.csv") and filename.startswith("people-")
    call = repo.calls[0]
    assert call["organization_id"] == ORG
    assert (call["search"], call["department"], call["employment_status"], call["sort"]) == (
        "zo",
        "R&D",
        "on_leave",
        "-department",
    )


def test_csv_formula_injection_is_neutralised() -> None:
    from app.services.people_export import build_people_csv, safe_cell

    for bad in ("=1+1", "+1", "-2", "@SUM(A1)", "\tx", "\rx"):
        assert safe_cell(bad) == f"'{bad}"
    assert safe_cell("Ada") == "Ada" and safe_cell(None) == ""
    text = build_people_csv([_person("EMP-2", '=HYPERLINK("x")')]).decode("utf-8-sig")
    assert "'=HYPERLINK" in text


@pytest.mark.asyncio
async def test_export_cap_returns_validation_error_and_audits_otherwise() -> None:
    from app.core.exceptions import ValidationError

    service = EmployeeService(_ExportRepo([], total=5001))  # type: ignore[arg-type]
    with pytest.raises(ValidationError, match="5000"):
        await service.export_csv(_exporter(Permission.PEOPLE_EXPORT))

    audit = _Audit()
    service = EmployeeService(_ExportRepo([_person("EMP-3", "Ada")]), audit)  # type: ignore[arg-type]
    await service.export_csv(_exporter(Permission.PEOPLE_EXPORT))
    assert audit.actions == ["employee.exported"]
