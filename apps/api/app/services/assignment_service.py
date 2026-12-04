"""Assignment lifecycle: reservations, approvals, and confirmations.

Implements the assignment lifecycle and its rules (MASTER FR-008): temporary
reservations expire, confirmed assignments have dates and update capacity, and
overallocation requires an explicit permission plus an override reason. The
manager always makes the final decision.
"""

import uuid
from dataclasses import dataclass
from datetime import datetime

from app.core.enums import AssignmentStatus, ProjectStatus
from app.core.exceptions import ConflictError, NotFound, ValidationError
from app.models.employee import Employee
from app.models.project import Project, ProjectAssignment, ProjectRoleRequirement
from app.repositories.assignment_repository import AssignmentRepository
from app.repositories.employee_repository import EmployeeRepository
from app.repositories.project_repository import ProjectRepository
from app.schemas.team import AssignmentCreate, AssignmentUpdate, ReservationCreate
from app.security.permissions import Permission
from app.security.principal import Principal
from app.services.capacity_service import CapacityService

# Allowed status transitions (MASTER FR-008).
_ALLOWED_TRANSITIONS: dict[AssignmentStatus, frozenset[AssignmentStatus]] = {
    AssignmentStatus.RECOMMENDED: frozenset({AssignmentStatus.RESERVED, AssignmentStatus.REJECTED}),
    AssignmentStatus.RESERVED: frozenset(
        {AssignmentStatus.PENDING_APPROVAL, AssignmentStatus.EXPIRED}
    ),
    AssignmentStatus.PENDING_APPROVAL: frozenset(
        {AssignmentStatus.CONFIRMED, AssignmentStatus.DECLINED}
    ),
    AssignmentStatus.CONFIRMED: frozenset({AssignmentStatus.ACTIVE, AssignmentStatus.CANCELLED}),
    AssignmentStatus.ACTIVE: frozenset({AssignmentStatus.ENDED}),
}


@dataclass(frozen=True, slots=True)
class AssignmentResult:
    assignment: ProjectAssignment
    warnings: list[str]


@dataclass(frozen=True, slots=True)
class ProjectClosureResult:
    project: Project
    released_allocations: int


class AssignmentService:
    def __init__(
        self,
        project_repository: ProjectRepository,
        employee_repository: EmployeeRepository,
        assignment_repository: AssignmentRepository,
        capacity_service: CapacityService,
    ) -> None:
        self._projects = project_repository
        self._employees = employee_repository
        self._assignments = assignment_repository
        self._capacity = capacity_service

    async def list_team(
        self, principal: Principal, project_id: uuid.UUID
    ) -> list[ProjectAssignment]:
        principal.require(Permission.PROJECTS_VIEW)
        await self._require_project(principal, project_id)
        return await self._assignments.list_for_project(principal.organization_id, project_id)

    async def reserve(
        self,
        principal: Principal,
        project_id: uuid.UUID,
        data: ReservationCreate,
    ) -> ProjectAssignment:
        principal.require(Permission.TEAM_ASSIGN)
        await self._require_project(principal, project_id)
        requirement = await self._require_requirement(
            principal, project_id, data.role_requirement_id
        )
        await self._require_employee(principal, data.employee_id)

        if data.expires_at <= datetime.now(data.expires_at.tzinfo):
            raise ValidationError("Reservation expiry must be in the future")

        # Prevent duplicate rows: an employee already on this role cannot be
        # reserved again (they are reserved/pending/confirmed already).
        existing = await self._assignments.find_active_for_employee_role(
            principal.organization_id, project_id, requirement.id, data.employee_id
        )
        if existing is not None:
            raise ConflictError(
                "This employee is already on this role "
                f"(status: {existing.status}); remove them first to change the assignment"
            )

        assignment = ProjectAssignment(
            organization_id=principal.organization_id,
            project_id=project_id,
            role_requirement_id=requirement.id,
            employee_id=data.employee_id,
            status=AssignmentStatus.RESERVED,
            allocation_percent=data.allocation_percent,
            expires_at=data.expires_at,
        )
        return await self._assignments.add(assignment)

    async def create_assignment(
        self,
        principal: Principal,
        project_id: uuid.UUID,
        data: AssignmentCreate,
    ) -> AssignmentResult:
        principal.require(Permission.TEAM_ASSIGN)
        await self._require_project(principal, project_id)
        requirement = await self._require_requirement(
            principal, project_id, data.role_requirement_id
        )
        employee = await self._require_employee(principal, data.employee_id)

        if data.end_date <= data.start_date:
            raise ValidationError("Assignment end date must be after the start date")

        # Reuse an existing reservation for this employee+role rather than
        # creating a duplicate row (reserve → confirm is one lifecycle).
        existing = await self._assignments.find_active_for_employee_role(
            principal.organization_id, project_id, requirement.id, data.employee_id
        )
        if existing is not None and existing.status == AssignmentStatus.CONFIRMED:
            raise ConflictError("This employee is already confirmed on this role")

        capacity = await self._capacity.compute_for_employee(
            principal.organization_id,
            employee,
            period_start=data.start_date,
            period_end=data.end_date,
            # Exclude the reservation being confirmed so it is not double-counted.
            exclude_assignment_id=existing.id if existing is not None else None,
        )
        warnings: list[str] = []
        would_remain = capacity.remaining_capacity_percent - data.allocation_percent
        if would_remain < 0:
            # Overallocation requires an explicit permission and an override reason.
            if not data.override_reason:
                raise ValidationError(
                    "Confirming this employee would exceed their capacity; "
                    "an override reason is required"
                )
            principal.require(Permission.TEAM_OVERRIDE_CAPACITY)
            warnings.append(f"Overallocation approved: remaining capacity would be {would_remain}%")

        if existing is not None:
            # Transition the existing reservation to CONFIRMED in place.
            existing.status = AssignmentStatus.CONFIRMED
            existing.allocation_percent = data.allocation_percent
            existing.start_date = data.start_date
            existing.end_date = data.end_date
            existing.expires_at = None
            existing.override_reason = data.override_reason
            existing.version += 1
            return AssignmentResult(assignment=existing, warnings=warnings)

        assignment = ProjectAssignment(
            organization_id=principal.organization_id,
            project_id=project_id,
            role_requirement_id=requirement.id,
            employee_id=data.employee_id,
            status=AssignmentStatus.CONFIRMED,
            allocation_percent=data.allocation_percent,
            start_date=data.start_date,
            end_date=data.end_date,
            override_reason=data.override_reason,
        )
        created = await self._assignments.add(assignment)
        return AssignmentResult(assignment=created, warnings=warnings)

    async def update_status(
        self,
        principal: Principal,
        assignment_id: uuid.UUID,
        data: AssignmentUpdate,
    ) -> ProjectAssignment:
        assignment = await self._assignments.get(principal.organization_id, assignment_id)
        if assignment is None:
            raise NotFound("Assignment not found")
        if assignment.version != data.version:
            raise ConflictError("Assignment was modified by someone else")

        current = AssignmentStatus(assignment.status)
        target = data.status
        # Removal from a project requires the remove permission.
        if target in {AssignmentStatus.CANCELLED, AssignmentStatus.ENDED}:
            principal.require(Permission.TEAM_REMOVE)
        else:
            principal.require(Permission.TEAM_ASSIGN)

        allowed = _ALLOWED_TRANSITIONS.get(current, frozenset())
        if target != current and target not in allowed:
            raise ValidationError(f"Cannot transition assignment from {current} to {target}")

        assignment.status = target
        if data.override_reason is not None:
            assignment.override_reason = data.override_reason
        assignment.version += 1
        return assignment

    async def remove_assignment(
        self,
        principal: Principal,
        assignment_id: uuid.UUID,
        *,
        version: int,
    ) -> None:
        """Remove an employee from the team (soft delete, preserves history)."""
        principal.require(Permission.TEAM_REMOVE)
        assignment = await self._assignments.get(principal.organization_id, assignment_id)
        if assignment is None:
            raise NotFound("Assignment not found")
        if assignment.version != version:
            raise ConflictError("Assignment was modified by someone else")
        await self._assignments.soft_delete(assignment)

    async def close_project(
        self, principal: Principal, project_id: uuid.UUID
    ) -> ProjectClosureResult:
        """Close a project and release future team allocations (MASTER FR-002, §32).

        Every capacity-consuming assignment (confirmed, active, reserved, or
        pending approval) is ended so the employees' future capacity is freed,
        then the project is marked completed. Rows are preserved as ENDED, never
        deleted, keeping the audit/revision history intact (MASTER 21).
        """
        principal.require(Permission.PROJECTS_CLOSE)
        project = await self._projects.get(principal.organization_id, project_id)
        if project is None:
            raise NotFound("Project not found")

        assignments = await self._assignments.list_for_project(
            principal.organization_id, project_id
        )
        released = 0
        for assignment in assignments:
            if self._assignments.is_confirmed(assignment.status) or self._assignments.is_tentative(
                assignment.status
            ):
                assignment.status = AssignmentStatus.ENDED
                assignment.version += 1
                released += 1

        project.status = ProjectStatus.COMPLETED
        project.version += 1
        return ProjectClosureResult(project=project, released_allocations=released)

    async def _require_project(self, principal: Principal, project_id: uuid.UUID) -> None:
        principal.require_project_visible(project_id)
        project = await self._projects.get(principal.organization_id, project_id)
        if project is None:
            raise NotFound("Project not found")

    async def _require_requirement(
        self,
        principal: Principal,
        project_id: uuid.UUID,
        requirement_id: uuid.UUID,
    ) -> ProjectRoleRequirement:
        requirement = await self._projects.get_requirement(
            principal.organization_id, requirement_id
        )
        if requirement is None or requirement.project_id != project_id:
            raise NotFound("Project role requirement not found")
        return requirement

    async def _require_employee(self, principal: Principal, employee_id: uuid.UUID) -> Employee:
        employee = await self._employees.get(principal.organization_id, employee_id)
        if employee is None:
            raise NotFound("Employee not found")
        return employee
