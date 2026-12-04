"""GET /api/v1/me — the caller's identity and resolved permissions."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_member_dashboard_service, get_principal
from app.core.db import get_session
from app.repositories.employee_repository import EmployeeRepository
from app.schemas.me import MeEmployee, MeRead
from app.schemas.member_dashboard import MemberDashboardRead
from app.security.principal import Principal
from app.services.member_dashboard_service import MemberDashboardService

router = APIRouter(tags=["me"])


@router.get("/me", response_model=MeRead)
async def read_me(
    principal: Principal = Depends(get_principal),
    session: AsyncSession = Depends(get_session),
) -> MeRead:
    employee = None
    if principal.employee_id is not None:
        record = await EmployeeRepository(session).get(
            principal.organization_id, principal.employee_id
        )
        if record is not None:
            employee = MeEmployee(
                id=record.id,
                display_name=record.display_name,
                job_title=record.job_title,
            )
    return MeRead(
        user_id=principal.user_id,
        organization_id=principal.organization_id,
        roles=sorted(principal.roles),
        permissions=sorted(str(p) for p in principal.permissions),
        employee=employee,
    )


@router.get("/me/dashboard", response_model=MemberDashboardRead)
async def read_my_dashboard(
    principal: Principal = Depends(get_principal),
    service: MemberDashboardService = Depends(get_member_dashboard_service),
) -> MemberDashboardRead:
    """The caller's own work overview; no ``people.view`` needed (own data only)."""
    return await service.get_own_overview(principal)
