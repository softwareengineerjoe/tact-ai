"""Employee directory business rules and authorization (MASTER FR-004)."""

import uuid
from datetime import UTC, datetime

from app.core.exceptions import ConflictError, NotFound, ValidationError
from app.models.employee import (
    Employee,
    EmployeeAvailability,
    EmployeeSkill,
)
from app.repositories.audit_repository import AuditRepository
from app.repositories.employee_repository import EmployeeRepository
from app.schemas.common import PageParams
from app.schemas.employee import (
    EmployeeAvailabilityPut,
    EmployeeCreate,
    EmployeeSkillsPut,
    EmployeeUpdate,
)
from app.security.permissions import Permission
from app.security.principal import Principal
from app.services.people_export import MAX_EXPORT_ROWS, build_people_csv, slugify


class EmployeeService:
    def __init__(
        self,
        repository: EmployeeRepository,
        audit_repository: AuditRepository | None = None,
    ) -> None:
        self._repository = repository
        self._audit = audit_repository

    async def _record(
        self,
        principal: Principal,
        action: str,
        employee_id: uuid.UUID,
        detail: str | None = None,
    ) -> None:
        if self._audit is None:
            return
        await self._audit.record(
            organization_id=principal.organization_id,
            actor_id=principal.user_id,
            action=action,
            resource_type="employee",
            resource_id=employee_id,
            detail=detail,
        )

    async def list_employees(
        self,
        principal: Principal,
        params: PageParams,
        *,
        search: str | None = None,
        department: str | None = None,
        employment_status: str | None = None,
        sort: str = "name",
    ) -> tuple[list[Employee], int]:
        principal.require(Permission.PEOPLE_VIEW)
        return await self._repository.list_page(
            principal.organization_id,
            limit=params.page_size,
            offset=params.offset,
            search=search,
            department=department,
            employment_status=employment_status,
            sort=sort,
        )

    async def export_csv(
        self,
        principal: Principal,
        *,
        search: str | None = None,
        department: str | None = None,
        employment_status: str | None = None,
        sort: str = "name",
    ) -> tuple[bytes, str, int]:
        """All rows matching the filters (same query as the list) as CSV."""
        principal.require(Permission.PEOPLE_EXPORT)
        items, total = await self._repository.list_page(
            principal.organization_id,
            limit=MAX_EXPORT_ROWS + 1,
            offset=0,
            search=search,
            department=department,
            employment_status=employment_status,
            sort=sort,
        )
        if total > MAX_EXPORT_ROWS:
            raise ValidationError(
                f"Too many people to export ({total}). "
                f"Narrow the filters to {MAX_EXPORT_ROWS} or fewer."
            )
        filters = {
            k: v
            for k, v in (
                ("search", search),
                ("department", department),
                ("status", employment_status),
                ("sort", sort),
            )
            if v
        }
        if self._audit is not None:
            await self._audit.record(
                organization_id=principal.organization_id,
                actor_id=principal.user_id,
                action="employee.exported",
                resource_type="employee",
                detail=f"{len(items)} rows; filters={filters}",
            )
        name = f"people-{datetime.now(UTC):%Y-%m-%d}"
        if department and slugify(department):
            name += f"-{slugify(department)}"
        return build_people_csv(items), f"{name}.csv", len(items)

    async def list_departments(self, principal: Principal) -> list[str]:
        principal.require(Permission.PEOPLE_VIEW)
        return await self._repository.list_departments(principal.organization_id)

    async def get_employee(self, principal: Principal, employee_id: uuid.UUID) -> Employee:
        principal.require(Permission.PEOPLE_VIEW)
        employee = await self._repository.get(principal.organization_id, employee_id)
        if employee is None:
            raise NotFound("Employee not found")
        return employee

    async def create_employee(self, principal: Principal, data: EmployeeCreate) -> Employee:
        principal.require(Permission.PEOPLE_EDIT)
        if await self._repository.get_by_code(principal.organization_id, data.employee_code):
            raise ConflictError("A person with this employee ID already exists")
        if await self._repository.get_by_email(principal.organization_id, str(data.email)):
            raise ConflictError("A person with this email already exists")
        employee = Employee(
            organization_id=principal.organization_id,
            employee_code=data.employee_code,
            display_name=data.display_name,
            email=data.email,
            job_title=data.job_title,
            department=data.department,
            primary_role=data.primary_role,
            time_zone=data.time_zone,
            employment_status=data.employment_status,
        )
        employee = await self._repository.add(employee)
        await self._record(principal, "employee.created", employee.id, employee.employee_code)
        return employee

    async def update_employee(
        self, principal: Principal, employee_id: uuid.UUID, data: EmployeeUpdate
    ) -> Employee:
        principal.require(Permission.PEOPLE_EDIT)
        employee = await self._repository.get(principal.organization_id, employee_id)
        if employee is None:
            raise NotFound("Employee not found")
        if employee.version != data.version:
            raise ConflictError("Employee was modified by someone else")

        updates = data.model_dump(exclude_unset=True, exclude={"version"})
        for field, value in updates.items():
            setattr(employee, field, value)
        employee.version += 1
        await self._record(principal, "employee.updated", employee.id, ", ".join(sorted(updates)))
        return employee

    # --- Skills (MASTER FR-004) ---

    async def list_skills(
        self, principal: Principal, employee_id: uuid.UUID
    ) -> list[EmployeeSkill]:
        principal.require(Permission.PEOPLE_VIEW)
        await self._require_employee(principal, employee_id)
        return await self._repository.list_skills(principal.organization_id, employee_id)

    async def set_skills(
        self, principal: Principal, employee_id: uuid.UUID, data: EmployeeSkillsPut
    ) -> list[EmployeeSkill]:
        principal.require(Permission.PEOPLE_SKILLS_MANAGE)
        await self._require_employee(principal, employee_id)

        rows: list[EmployeeSkill] = []
        for item in data.skills:
            skill = await self._repository.ensure_skill(
                principal.organization_id, item.skill_name, item.category
            )
            rows.append(
                EmployeeSkill(
                    organization_id=principal.organization_id,
                    employee_id=employee_id,
                    skill_id=skill.id,
                    skill=skill,
                    proficiency_level=item.proficiency_level,
                    years_of_experience=item.years_of_experience,
                )
            )
        saved = await self._repository.replace_skills(principal.organization_id, employee_id, rows)
        await self._record(
            principal, "employee.skills_updated", employee_id, f"{len(saved)} skills"
        )
        return saved

    # --- Availability (MASTER FR-006) ---

    async def list_availability(
        self, principal: Principal, employee_id: uuid.UUID
    ) -> list[EmployeeAvailability]:
        principal.require(Permission.PEOPLE_AVAILABILITY_VIEW)
        await self._require_employee(principal, employee_id)
        return await self._repository.list_availability(principal.organization_id, employee_id)

    async def set_availability(
        self, principal: Principal, employee_id: uuid.UUID, data: EmployeeAvailabilityPut
    ) -> list[EmployeeAvailability]:
        principal.require(Permission.PEOPLE_AVAILABILITY_MANAGE)
        await self._require_employee(principal, employee_id)

        rows = [
            EmployeeAvailability(
                organization_id=principal.organization_id,
                employee_id=employee_id,
                period_start=item.period_start,
                period_end=item.period_end,
                status=item.status,
                base_capacity_percent=item.base_capacity_percent,
                note=item.note,
                data_source=item.data_source,
            )
            for item in data.periods
        ]
        saved = await self._repository.replace_availability(
            principal.organization_id, employee_id, rows
        )
        await self._record(
            principal, "employee.availability_updated", employee_id, f"{len(saved)} periods"
        )
        return saved

    async def _require_employee(self, principal: Principal, employee_id: uuid.UUID) -> Employee:
        employee = await self._repository.get(principal.organization_id, employee_id)
        if employee is None:
            raise NotFound("Employee not found")
        return employee
