"""Response shape of GET /dashboard: the admin's figures, all counted by the database.

The names follow the frontend's `Dashboard` type (frontend/src/modules/dashboard/types.ts),
in snake_case. Dates are hospital (Cairo) dates. Every count is a number of rows.
"""

from datetime import date
from decimal import Decimal

from pydantic import BaseModel


class DayBookings(BaseModel):
    """What is booked on one day, cancelled ones left out. Unit: number of bookings."""

    date: date
    visits: int
    sessions: int  # dialysis sessions
    operations: int


class WaitingCounts(BaseModel):
    """Things nobody has finished yet. Unit: number of rows."""

    visits_without_outcome: int  # still "booked" on an earlier day
    sessions_not_recorded: int  # still "scheduled" on an earlier day
    operations_not_recorded: int  # still "scheduled" on an earlier day
    new_inquiries: int  # contact messages with status "new"


class Totals(BaseModel):
    patients: int  # patients on file
    doctors: int


class VisitStatusCounts(BaseModel):
    """All visits on file, by status."""

    booked: int
    completed: int
    cancelled: int


class MonthCount(BaseModel):
    month: str  # "2026-12"
    count: int  # completed visits in that month


class DoctorCount(BaseModel):
    doctor_id: int
    full_name: str
    count: int  # completed visits of this doctor, all time


class VisitFees(BaseModel):
    """What patients paid for completed visits (price_paid). Unit: EGP. Unpaid visits add 0."""

    this_month: Decimal  # this month so far
    last_month: Decimal
    all_time: Decimal


class SessionResultCounts(BaseModel):
    """Dialysis sessions of the last 30 days (today included), by how they ended."""

    completed: int
    missed: int
    cancelled: int


class TreatmentFigures(BaseModel):
    sessions_today: int  # dialysis sessions today, not cancelled
    active_schedules: int  # is_active and the end date has not passed
    planned_operations: int  # "scheduled" operations from today on
    recent_sessions: SessionResultCounts


class DashboardRead(BaseModel):
    today: date
    visits_today: int  # booked and completed, not cancelled
    week_ahead: list[DayBookings]  # today and the 6 days after it
    waiting: WaitingCounts
    totals: Totals
    appointments_by_status: VisitStatusCounts
    completed_by_month: list[MonthCount]  # 6 months, oldest first, this month last
    completed_by_doctor: list[DoctorCount]  # every doctor (0 included), most first
    fees: VisitFees
    treatment: TreatmentFigures
