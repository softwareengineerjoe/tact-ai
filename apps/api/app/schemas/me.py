"""Current-user schema (GET /api/v1/me)."""

import uuid

from pydantic import BaseModel


class MeEmployee(BaseModel):
    id: uuid.UUID
    display_name: str
    job_title: str | None = None


class MeRead(BaseModel):
    user_id: uuid.UUID
    organization_id: uuid.UUID
    roles: list[str]
    permissions: list[str]
    employee: MeEmployee | None = None
