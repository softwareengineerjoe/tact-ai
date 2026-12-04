"""A principal with a project scope (the demo Team Member) only sees assigned
projects (MASTER 10.5). Out-of-scope projects behave as if they do not exist."""

import uuid

import pytest
from app.agents.tools import TOOLS, ToolContext
from app.core.exceptions import NotFound
from app.models.feedback import Feedback
from app.models.project import Project
from app.models.ticket import Ticket
from app.schemas.common import PageParams
from app.security.permissions import Permission
from app.security.principal import Principal
from app.services.employee_service import EmployeeService
from app.services.feedback_service import FeedbackService
from app.services.project_overview_service import ProjectOverviewService
from app.services.project_service import ProjectService
from app.services.ticket_service import TicketService

ORG = uuid.UUID("00000000-0000-0000-0000-0000000000a1")
ME = uuid.uuid4()
MINE = uuid.uuid4()
OTHER = uuid.uuid4()


def _principal(*permissions: Permission, scope: frozenset[uuid.UUID] | None) -> Principal:
    return Principal(
        user_id=uuid.uuid4(),
        organization_id=ORG,
        roles=frozenset(),
        permissions=frozenset(permissions),
        employee_id=ME,
        project_scope=scope,
    )


SCOPED = frozenset({MINE})


def _project(project_id: uuid.UUID, name: str) -> Project:
    return Project(id=project_id, organization_id=ORG, name=name, status="active")


class _ProjectRepo:
    def __init__(self) -> None:
        self._all = [_project(MINE, "Helios"), _project(OTHER, "Atlas")]

    async def list_page(  # type: ignore[no-untyped-def]
        self, organization_id, *, limit, offset, status=None, search=None, project_ids=None
    ):
        items = [p for p in self._all if project_ids is None or p.id in project_ids]
        return items, len(items)

    async def get(self, organization_id, project_id):  # type: ignore[no-untyped-def]
        return next((p for p in self._all if p.id == project_id), None)

    async def list_requirements(self, organization_id, project_id):  # type: ignore[no-untyped-def]
        return []


class _TicketRepo:
    def __init__(self) -> None:
        self.mine = Ticket(id=uuid.uuid4(), organization_id=ORG, project_id=MINE, title="a")
        self.other = Ticket(id=uuid.uuid4(), organization_id=ORG, project_id=OTHER, title="b")

    async def list_for_organization(  # type: ignore[no-untyped-def]
        self, organization_id, *, limit, offset, project_ids=None
    ):
        items = [
            t for t in (self.mine, self.other) if project_ids is None or t.project_id in project_ids
        ]
        return items, len(items)

    async def list_for_project(self, organization_id, project_id):  # type: ignore[no-untyped-def]
        return [t for t in (self.mine, self.other) if t.project_id == project_id]

    async def get_with_detail(self, organization_id, ticket_id):  # type: ignore[no-untyped-def]
        return next((t for t in (self.mine, self.other) if t.id == ticket_id), None)


class _FeedbackRepo:
    async def list_for_project(  # type: ignore[no-untyped-def]
        self, organization_id, project_id, *, include_private, employee_id=None
    ):
        return [Feedback(id=uuid.uuid4(), project_id=project_id)]


def _tickets() -> tuple[TicketService, _TicketRepo]:
    repo = _TicketRepo()
    return TicketService(repo, _ProjectRepo(), None), repo  # type: ignore[arg-type]


@pytest.mark.asyncio
async def test_project_list_is_limited_to_assigned_projects() -> None:
    service = ProjectService(_ProjectRepo())  # type: ignore[arg-type]
    page = PageParams(page=1, page_size=20)
    scoped = _principal(Permission.PROJECTS_VIEW, scope=SCOPED)
    items, total = await service.list_projects(scoped, page)
    assert [p.name for p in items] == ["Helios"] and total == 1
    unrestricted = _principal(Permission.PROJECTS_VIEW, scope=None)
    items, _ = await service.list_projects(unrestricted, page)
    assert len(items) == 2


@pytest.mark.asyncio
async def test_unassigned_project_detail_and_requirements_are_not_found() -> None:
    service = ProjectService(_ProjectRepo())  # type: ignore[arg-type]
    scoped = _principal(Permission.PROJECTS_VIEW, scope=SCOPED)
    assert (await service.get_project(scoped, MINE)).name == "Helios"
    with pytest.raises(NotFound):
        await service.get_project(scoped, OTHER)
    with pytest.raises(NotFound):
        await service.list_requirements(scoped, OTHER)


@pytest.mark.asyncio
async def test_unassigned_project_overview_is_not_found() -> None:
    service = ProjectOverviewService(_ProjectRepo(), None, None)  # type: ignore[arg-type]
    scoped = _principal(Permission.PROJECTS_VIEW, scope=SCOPED)
    with pytest.raises(NotFound):
        await service.get_overview(scoped, OTHER)


@pytest.mark.asyncio
async def test_ticket_list_and_detail_follow_project_scope() -> None:
    service, repo = _tickets()
    scoped = _principal(Permission.TICKETS_VIEW, scope=SCOPED)
    items, total = await service.list_for_organization(scoped, PageParams(page=1, page_size=20))
    assert items == [repo.mine] and total == 1
    assert await service.list_for_project(scoped, MINE) == [repo.mine]
    with pytest.raises(NotFound):
        await service.list_for_project(scoped, OTHER)
    assert await service.get(scoped, repo.mine.id) is repo.mine
    with pytest.raises(NotFound):
        await service.get(scoped, repo.other.id)


@pytest.mark.asyncio
async def test_project_feedback_requires_assigned_project() -> None:
    service = FeedbackService(_FeedbackRepo(), _ProjectRepo(), None, None)  # type: ignore[arg-type]
    scoped = _principal(Permission.FEEDBACK_VIEW_SHARED, scope=SCOPED)
    assert len(await service.list_for_project(scoped, MINE)) == 1
    with pytest.raises(NotFound):
        await service.list_for_project(scoped, OTHER)


@pytest.mark.asyncio
async def test_assistant_tools_cannot_reveal_unassigned_projects() -> None:
    tickets, _ = _tickets()
    scoped = _principal(Permission.PROJECTS_VIEW, Permission.TICKETS_VIEW, scope=SCOPED)
    ctx = ToolContext(
        principal=scoped,
        projects=ProjectService(_ProjectRepo()),  # type: ignore[arg-type]
        employees=EmployeeService(None),  # type: ignore[arg-type]
        tickets=tickets,
        feedback=FeedbackService(None, None, None, None),  # type: ignore[arg-type]
    )
    found = await TOOLS["search_projects"].run(ctx, {})
    assert [p["name"] for p in found.data["items"]] == ["Helios"]
    with pytest.raises(NotFound):
        await TOOLS["get_project"].run(ctx, {"project_id": str(OTHER)})
    with pytest.raises(NotFound):
        await TOOLS["get_project_tickets"].run(ctx, {"project_id": str(OTHER)})
