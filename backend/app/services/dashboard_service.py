"""The admin's dashboard: every figure is a COUNT or SUM that PostgreSQL works out.

Only numbers come back from the database, never the rows themselves, so the page stays fast
however many visits there are. Days and months are hospital (Cairo) days and months.
"""

from datetime import date, datetime, timedelta
from decimal import Decimal
from typing import Any

from sqlalchemy import ColumnElement, Date, and_, cast, func, or_, select
from sqlalchemy.orm import Session

from app.core.config import HOSPITAL_TIMEZONE
from app.models import (
    Appointment,
    AppointmentStatus,
    ContactInquiry,
    DialysisSchedule,
    DialysisSession,
    Doctor,
    InquiryStatus,
    Operation,
    OperationStatus,
    Patient,
    SessionStatus,
    User,
)
from app.schemas.dashboard import (
    DashboardRead,
    DayBookings,
    DoctorCount,
    MonthCount,
    SessionResultCounts,
    Totals,
    TreatmentFigures,
    VisitFees,
    VisitStatusCounts,
    WaitingCounts,
)

DAYS_AHEAD = 7  # today and the 6 days after it. Unit: days.
MONTHS_SHOWN = 6  # this month and the 5 before it. Unit: months.
RECENT_DAYS = 30  # "the last 30 days" of dialysis results, today included. Unit: days.
NO_FEES = Decimal("0.00")  # EGP, when no completed visit was paid


# ---------- small helpers, shared by the figures below ----------


def _hospital_date(timestamp: Any) -> ColumnElement[date]:
    """The Cairo date of a timestamptz column.

    Why: a visit at 2026-12-22T23:30Z is on the 23rd in Cairo (UTC+2), and the admin counts
    Cairo days. timezone('Africa/Cairo', x) gives the Cairo wall-clock time; ::date keeps the day.
    """
    return cast(func.timezone(HOSPITAL_TIMEZONE.key, timestamp), Date)


def _count(db: Session, model: Any, *conditions: ColumnElement[bool]) -> int:
    """SELECT count(*) FROM <model> WHERE <conditions>."""
    return db.scalar(select(func.count()).select_from(model).where(*conditions)) or 0


def _count_per_day(
    db: Session,
    day: ColumnElement[date],
    first_day: date,
    last_day: date,
    *conditions: ColumnElement[bool],
) -> dict[date, int]:
    """Rows per day between two days (both included). Days without rows are missing."""
    statement = (
        select(day, func.count()).where(day.between(first_day, last_day), *conditions).group_by(day)
    )
    return {row_day: count for row_day, count in db.execute(statement).all()}


def _count_per_status(db: Session, status: Any, *conditions: ColumnElement[bool]) -> dict[str, int]:
    """Rows per status, e.g. {"booked": 4, "completed": 9}. Statuses without rows are missing."""
    statement = select(status, func.count()).where(*conditions).group_by(status)
    return {row_status: count for row_status, count in db.execute(statement).all()}


def _first_days_of_recent_months(today: date) -> list[date]:
    """The 1st of this month and of the months before it, oldest first.

    2026-12-22 -> [2026-07-01, 2026-08-01, ..., 2026-12-01].
    """
    months = []
    year, month = today.year, today.month
    for _ in range(MONTHS_SHOWN):
        months.append(date(year, month, 1))
        year, month = (year, month - 1) if month > 1 else (year - 1, 12)
    return list(reversed(months))


# ---------- the figures ----------


def _week_ahead(db: Session, today: date) -> list[DayBookings]:
    days = [today + timedelta(days=offset) for offset in range(DAYS_AHEAD)]
    first_day, last_day = days[0], days[-1]
    visits = _count_per_day(
        db,
        _hospital_date(Appointment.scheduled_at),
        first_day,
        last_day,
        Appointment.status != AppointmentStatus.CANCELLED,
    )
    sessions = _count_per_day(
        db,
        DialysisSession.session_date,
        first_day,
        last_day,
        DialysisSession.status != SessionStatus.CANCELLED,
    )
    operations = _count_per_day(
        db,
        _hospital_date(Operation.scheduled_at),
        first_day,
        last_day,
        Operation.status != OperationStatus.CANCELLED,
    )
    return [
        DayBookings(
            date=day,
            visits=visits.get(day, 0),
            sessions=sessions.get(day, 0),
            operations=operations.get(day, 0),
        )
        for day in days
    ]


def _waiting(db: Session, today: date) -> WaitingCounts:
    return WaitingCounts(
        visits_without_outcome=_count(
            db,
            Appointment,
            Appointment.status == AppointmentStatus.BOOKED,
            _hospital_date(Appointment.scheduled_at) < today,
        ),
        sessions_not_recorded=_count(
            db,
            DialysisSession,
            DialysisSession.status == SessionStatus.SCHEDULED,
            DialysisSession.session_date < today,
        ),
        operations_not_recorded=_count(
            db,
            Operation,
            Operation.status == OperationStatus.SCHEDULED,
            _hospital_date(Operation.scheduled_at) < today,
        ),
        new_inquiries=_count(db, ContactInquiry, ContactInquiry.status == InquiryStatus.NEW),
    )


def _appointments_by_status(db: Session) -> VisitStatusCounts:
    counts = _count_per_status(db, Appointment.status)
    return VisitStatusCounts(
        booked=counts.get(AppointmentStatus.BOOKED, 0),
        completed=counts.get(AppointmentStatus.COMPLETED, 0),
        cancelled=counts.get(AppointmentStatus.CANCELLED, 0),
    )


def _completed_by_month(db: Session, months: list[date]) -> list[MonthCount]:
    visit_day = _hospital_date(Appointment.scheduled_at)
    month_label = func.to_char(visit_day, "YYYY-MM")  # "2026-12"
    statement = (
        select(month_label, func.count())
        .where(Appointment.status == AppointmentStatus.COMPLETED, visit_day >= months[0])
        .group_by(month_label)
    )
    counts = {label: count for label, count in db.execute(statement).all()}
    labels = [f"{first_day:%Y-%m}" for first_day in months]
    return [MonthCount(month=label, count=counts.get(label, 0)) for label in labels]


def _completed_by_doctor(db: Session) -> list[DoctorCount]:
    """Every doctor, also those with no completed visit (LEFT JOIN gives them 0)."""
    completed_count = func.count(Appointment.id)  # counts only the joined visits, not NULLs
    statement = (
        select(Doctor.user_id, User.full_name, completed_count)
        .join(User, User.id == Doctor.user_id)
        .outerjoin(
            Appointment,
            and_(
                Appointment.doctor_id == Doctor.user_id,
                Appointment.status == AppointmentStatus.COMPLETED,
            ),
        )
        .group_by(Doctor.user_id, User.full_name)
        .order_by(completed_count.desc(), User.full_name, Doctor.user_id)
    )
    return [
        DoctorCount(doctor_id=doctor_id, full_name=full_name, count=count)
        for doctor_id, full_name, count in db.execute(statement).all()
    ]


def _sum_fees(db: Session, *conditions: ColumnElement[bool]) -> Decimal:
    """Sum of price_paid of completed visits. NULL (not paid) is skipped by SUM. Unit: EGP."""
    statement = select(func.coalesce(func.sum(Appointment.price_paid), NO_FEES)).where(
        Appointment.status == AppointmentStatus.COMPLETED, *conditions
    )
    return db.scalar(statement) or NO_FEES


def _fees(db: Session, months: list[date]) -> VisitFees:
    visit_day = _hospital_date(Appointment.scheduled_at)
    this_month_start, last_month_start = months[-1], months[-2]
    return VisitFees(
        this_month=_sum_fees(db, visit_day >= this_month_start),
        last_month=_sum_fees(db, visit_day >= last_month_start, visit_day < this_month_start),
        all_time=_sum_fees(db),
    )


def _treatment(db: Session, today: date, sessions_today: int) -> TreatmentFigures:
    results = _count_per_status(
        db,
        DialysisSession.status,
        DialysisSession.session_date > today - timedelta(days=RECENT_DAYS),
        DialysisSession.session_date <= today,
    )
    return TreatmentFigures(
        sessions_today=sessions_today,
        # Why the end date too: nothing sets is_active = false when end_date passes.
        active_schedules=_count(
            db,
            DialysisSchedule,
            DialysisSchedule.is_active,
            or_(DialysisSchedule.end_date.is_(None), DialysisSchedule.end_date >= today),
        ),
        planned_operations=_count(
            db,
            Operation,
            Operation.status == OperationStatus.SCHEDULED,
            _hospital_date(Operation.scheduled_at) >= today,
        ),
        recent_sessions=SessionResultCounts(
            completed=results.get(SessionStatus.COMPLETED, 0),
            missed=results.get(SessionStatus.MISSED, 0),
            cancelled=results.get(SessionStatus.CANCELLED, 0),
        ),
    )


def get_dashboard(db: Session) -> DashboardRead:
    today = datetime.now(HOSPITAL_TIMEZONE).date()
    months = _first_days_of_recent_months(today)
    week_ahead = _week_ahead(db, today)
    bookings_today = week_ahead[0]  # the week starts today, so its first day is today
    return DashboardRead(
        today=today,
        visits_today=bookings_today.visits,
        week_ahead=week_ahead,
        waiting=_waiting(db, today),
        totals=Totals(patients=_count(db, Patient), doctors=_count(db, Doctor)),
        appointments_by_status=_appointments_by_status(db),
        completed_by_month=_completed_by_month(db, months),
        completed_by_doctor=_completed_by_doctor(db),
        fees=_fees(db, months),
        treatment=_treatment(db, today, sessions_today=bookings_today.sessions),
    )
