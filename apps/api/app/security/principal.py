"""The authorization subject passed into every service (BACKEND_STANDARDS 11.2)."""

import uuid
from collections.abc import Iterable
from dataclasses import dataclass, field

from app.core.exceptions import NotFound, PermissionDenied
from app.security.permissions import Permission


@dataclass(frozen=True, slots=True)
class Principal:
    user_id: uuid.UUID
    organization_id: uuid.UUID
    roles: frozenset[str]
    permissions: frozenset[Permission]
    # Project-scoped grants: project_id -> permissions valid only on that project.
    project_permissions: dict[uuid.UUID, frozenset[Permission]] = field(default_factory=dict)
    # The caller's own employee record, when the identity maps to one (optional).
    employee_id: uuid.UUID | None = None
    # When set, the caller may only see these projects (MASTER 10.5: a team member
    # sees assigned projects). None means unrestricted.
    project_scope: frozenset[uuid.UUID] | None = None

    def can_see_project(self, project_id: uuid.UUID) -> bool:
        return self.project_scope is None or project_id in self.project_scope

    def require_project_visible(self, project_id: uuid.UUID) -> None:
        """Out-of-scope projects look like they do not exist (404, no data leak)."""
        if not self.can_see_project(project_id):
            raise NotFound("Project not found")

    def has(self, permission: Permission) -> bool:
        return permission in self.permissions

    def require(self, permission: Permission) -> None:
        if permission not in self.permissions:
            raise PermissionDenied(f"Missing permission: {permission}")

    def require_any(self, permissions: Iterable[Permission]) -> None:
        if not any(p in self.permissions for p in permissions):
            raise PermissionDenied("Missing all of the required permissions")

    def require_all(self, permissions: Iterable[Permission]) -> None:
        missing = [p for p in permissions if p not in self.permissions]
        if missing:
            raise PermissionDenied(f"Missing permissions: {', '.join(missing)}")

    def require_on_project(self, project_id: uuid.UUID, permission: Permission) -> None:
        """Authoritative for project-scoped access (MASTER 10.3, 28)."""
        if permission in self.permissions:
            return
        if permission in self.project_permissions.get(project_id, frozenset()):
            return
        raise PermissionDenied(f"Missing project permission: {permission}")
