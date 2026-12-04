"""Seed dates are anchored to "today" so the demo never goes stale."""

from datetime import UTC, datetime

from app.seed import compute_seed_dates


def _window_covers(start: datetime, end: datetime, day: datetime) -> bool:
    return start <= day <= end


def test_story_holds_for_any_anchor_date() -> None:
    for now in (
        datetime(2026, 12, 4, 15, 30, tzinfo=UTC),
        datetime(2027, 6, 1, tzinfo=UTC),
        datetime(2030, 2, 28, 23, 59, tzinfo=UTC),
    ):
        today = datetime(now.year, now.month, now.day, tzinfo=UTC)
        d = compute_seed_dates(now)

        # Helios is active and its assignments cover today with room to spare.
        assert _window_covers(d.helios_start, d.helios_end, today)
        assert (d.helios_end - today).days >= 30
        # Atlas is still staffing: starts in the future.
        assert d.atlas_start > today
        assert d.atlas_end > d.atlas_start
        # Availability covers today, the next 90 days and the Atlas period.
        assert d.availability_start < today
        assert d.availability_end >= d.atlas_end
        assert (d.availability_end - today).days >= 90
        # Open tickets are overdue; the done one is further back.
        for due in (d.ticket_in_progress_due, d.ticket_blocked_due, d.ticket_ready_due):
            assert due < today
        assert d.ticket_done_due < d.ticket_blocked_due


def test_defaults_to_the_current_date() -> None:
    d = compute_seed_dates()
    assert d.helios_start < datetime.now(UTC) < d.helios_end
