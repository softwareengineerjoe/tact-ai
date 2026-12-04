"""CSV export of the people directory (MASTER 16.2).

Only directory fields are exported: no skills, availability or feedback.
"""

import csv
import io
import re

from app.core.enums import EmploymentStatus
from app.models.employee import Employee

MAX_EXPORT_ROWS = 5000

HEADERS = (
    "Employee ID",
    "Name",
    "Email",
    "Job title",
    "Department",
    "Primary role",
    "Time zone",
    "Status",
)

STATUS_LABELS = {
    EmploymentStatus.ACTIVE.value: "Active",
    EmploymentStatus.INACTIVE.value: "Inactive",
    EmploymentStatus.ON_LEAVE.value: "On leave",
    EmploymentStatus.UNAVAILABLE.value: "Unavailable",
    EmploymentStatus.ARCHIVED.value: "Archived",
}

_FORMULA_PREFIXES = ("=", "+", "-", "@", "\t", "\r")


def safe_cell(value: str | None) -> str:
    """Neutralise spreadsheet formula injection by prefixing a single quote."""
    if not value:
        return ""
    return f"'{value}" if value.startswith(_FORMULA_PREFIXES) else value


def build_people_csv(employees: list[Employee]) -> bytes:
    """UTF-8 with BOM (Excel) and CRLF line endings."""
    buffer = io.StringIO(newline="")
    writer = csv.writer(buffer, lineterminator="\r\n")
    writer.writerow(HEADERS)
    for e in employees:
        status = str(getattr(e.employment_status, "value", e.employment_status))
        writer.writerow(
            [
                safe_cell(e.employee_code),
                safe_cell(e.display_name),
                safe_cell(e.email),
                safe_cell(e.job_title),
                safe_cell(e.department),
                safe_cell(e.primary_role),
                safe_cell(e.time_zone),
                STATUS_LABELS.get(status, status),
            ]
        )
    return b"\xef\xbb\xbf" + buffer.getvalue().encode("utf-8")


def slugify(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
