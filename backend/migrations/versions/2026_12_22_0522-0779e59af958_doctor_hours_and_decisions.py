"""doctor hours and decisions

Karim's Phase 2 additions (appointment booking), as their own step after 073cd3047c94,
so databases that already ran 073cd3047c94 get them too:

- doctor_availability: each doctor's weekly hours; booking only offers times inside them.
- doctor_decisions: what a doctor decides after a visit (dialysis or an operation).
  A dialysis schedule and an operation each come from exactly one decision (decision_id, unique).
- Deleting a patient keeps their medical records: patient_id becomes optional and
  ON DELETE SET NULL (was required and RESTRICT) on the five record tables below.
- dialysis_sessions: one session per schedule per day, and two rules: a booked session has a
  machine and times, a completed one has its measurements.

Revision ID: 0779e59af958
Revises: 073cd3047c94
Create Date: 2026-12-22 05:22:56.875874

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = "0779e59af958"
down_revision: str | Sequence[str] | None = "073cd3047c94"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

# Every name below is wrapped in op.f(): it is already the final name, so the naming
# convention (app/database/base.py) must not add its prefix again.

# The tables whose patient_id becomes optional, ON DELETE SET NULL.
PATIENT_RECORD_TABLES = [
    "appointments",
    "dialysis_schedules",
    "dialysis_sessions",
    "operations",
    "patient_files",
]
# The tables that now come from one doctor's decision each.
DECIDED_TABLES = ["dialysis_schedules", "operations"]

COMPLETED_HAS_MEASUREMENTS = (
    "status <> 'completed' OR (pre_weight_kg IS NOT NULL AND post_weight_kg IS NOT NULL "
    "AND pre_bp_systolic IS NOT NULL AND pre_bp_diastolic IS NOT NULL "
    "AND post_bp_systolic IS NOT NULL AND post_bp_diastolic IS NOT NULL)"
)
BOOKED_HAS_MACHINE_AND_TIMES = (
    "status NOT IN ('scheduled', 'completed') "
    "OR (machine_id IS NOT NULL AND started_at IS NOT NULL AND ended_at IS NOT NULL)"
)


def upgrade() -> None:
    op.create_table('doctor_availability',
    sa.Column('id', sa.Integer(), sa.Identity(always=False), nullable=False),
    sa.Column('doctor_id', sa.Integer(), nullable=False),
    sa.Column('day_of_week', sa.Enum('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday', name='day_of_week', native_enum=False, create_constraint=True, length=10), nullable=False),
    sa.Column('start_time', sa.Time(), nullable=False),
    sa.Column('end_time', sa.Time(), nullable=False),
    sa.CheckConstraint('end_time > start_time', name=op.f('ck_doctor_availability_ends_after_start')),
    sa.ForeignKeyConstraint(['doctor_id'], ['doctors.user_id'], name=op.f('fk_doctor_availability_doctor_id_doctors'), ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_doctor_availability'))
    )  # fmt: skip
    op.create_index(op.f("ix_doctor_availability_doctor_id"), "doctor_availability", ["doctor_id"])

    op.create_table('doctor_decisions',
    sa.Column('id', sa.Integer(), sa.Identity(always=False), nullable=False),
    sa.Column('appointment_id', sa.Integer(), nullable=False),
    sa.Column('decision_type', sa.Enum('dialysis', 'operation', name='decision_type', native_enum=False, create_constraint=True, length=20), nullable=False),
    sa.Column('sessions_per_week', sa.SmallInteger(), nullable=True),
    sa.Column('duration_minutes', sa.Integer(), nullable=True),
    sa.Column('end_date', sa.Date(), nullable=True),
    sa.Column('operation_name', sa.String(length=150), nullable=True),
    sa.Column('notes', sa.Text(), nullable=True),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint("(decision_type = 'dialysis' AND sessions_per_week IS NOT NULL AND duration_minutes IS NOT NULL AND end_date IS NOT NULL AND operation_name IS NULL) OR (decision_type = 'operation' AND operation_name IS NOT NULL AND sessions_per_week IS NULL AND duration_minutes IS NULL AND end_date IS NULL)", name=op.f('ck_doctor_decisions_columns_match_type')),
    sa.CheckConstraint('duration_minutes > 0', name=op.f('ck_doctor_decisions_duration_positive')),
    sa.CheckConstraint('sessions_per_week BETWEEN 1 AND 7', name=op.f('ck_doctor_decisions_sessions_per_week_1_to_7')),
    sa.ForeignKeyConstraint(['appointment_id'], ['appointments.id'], name=op.f('fk_doctor_decisions_appointment_id_appointments'), ondelete='RESTRICT'),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_doctor_decisions'))
    )  # fmt: skip
    op.create_index(
        op.f("ix_doctor_decisions_appointment_id"), "doctor_decisions", ["appointment_id"]
    )

    for table in PATIENT_RECORD_TABLES:
        _set_patient_rule(table, nullable=True, ondelete="SET NULL")

    # NOT NULL without a default works because these tables are still empty everywhere
    # (no endpoint fills them yet). If one has rows, the upgrade stops and changes nothing.
    for table in DECIDED_TABLES:
        op.add_column(table, sa.Column("decision_id", sa.Integer(), nullable=False))
        op.create_foreign_key(
            op.f(f"fk_{table}_decision_id_doctor_decisions"),
            table,
            "doctor_decisions",
            ["decision_id"],
            ["id"],
            ondelete="RESTRICT",
        )
        op.create_unique_constraint(op.f(f"uq_{table}_decision_id"), table, ["decision_id"])

    # The (schedule_id, patient_id) key gets its own name and ON UPDATE CASCADE: when a deleted
    # patient's schedule gets patient_id = NULL, its sessions follow. A NULL in a two-column key
    # turns that check off, so schedule_id also gets a key of its own (the old name).
    op.drop_constraint(
        op.f("fk_dialysis_sessions_schedule_id_dialysis_schedules"),
        "dialysis_sessions",
        type_="foreignkey",
    )
    op.create_foreign_key(
        op.f("fk_dialysis_sessions_schedule_id_patient_id_dialysis_schedules"),
        "dialysis_sessions",
        "dialysis_schedules",
        ["schedule_id", "patient_id"],
        ["id", "patient_id"],
        onupdate="CASCADE",
        ondelete="RESTRICT",
    )
    op.create_foreign_key(
        op.f("fk_dialysis_sessions_schedule_id_dialysis_schedules"),
        "dialysis_sessions",
        "dialysis_schedules",
        ["schedule_id"],
        ["id"],
        ondelete="RESTRICT",
    )
    op.create_unique_constraint(
        op.f("uq_dialysis_sessions_schedule_id_session_date"),
        "dialysis_sessions",
        ["schedule_id", "session_date"],
    )
    op.create_check_constraint(
        op.f("ck_dialysis_sessions_completed_has_measurements"),
        "dialysis_sessions",
        COMPLETED_HAS_MEASUREMENTS,
    )
    op.create_check_constraint(
        op.f("ck_dialysis_sessions_booked_has_machine_and_times"),
        "dialysis_sessions",
        BOOKED_HAS_MACHINE_AND_TIMES,
    )


def downgrade() -> None:
    """Back to 073cd3047c94. Stops if a record has lost its patient (patient_id is NULL)."""
    for name in (
        "ck_dialysis_sessions_booked_has_machine_and_times",
        "ck_dialysis_sessions_completed_has_measurements",
    ):
        op.drop_constraint(op.f(name), "dialysis_sessions", type_="check")
    op.drop_constraint(
        op.f("uq_dialysis_sessions_schedule_id_session_date"), "dialysis_sessions", type_="unique"
    )
    for name in (
        "fk_dialysis_sessions_schedule_id_dialysis_schedules",
        "fk_dialysis_sessions_schedule_id_patient_id_dialysis_schedules",
    ):
        op.drop_constraint(op.f(name), "dialysis_sessions", type_="foreignkey")
    op.create_foreign_key(
        op.f("fk_dialysis_sessions_schedule_id_dialysis_schedules"),
        "dialysis_sessions",
        "dialysis_schedules",
        ["schedule_id", "patient_id"],
        ["id", "patient_id"],
        ondelete="RESTRICT",
    )

    for table in DECIDED_TABLES:
        op.drop_constraint(op.f(f"uq_{table}_decision_id"), table, type_="unique")
        op.drop_constraint(
            op.f(f"fk_{table}_decision_id_doctor_decisions"), table, type_="foreignkey"
        )
        op.drop_column(table, "decision_id")

    for table in PATIENT_RECORD_TABLES:
        _set_patient_rule(table, nullable=False, ondelete="RESTRICT")

    op.drop_index(op.f("ix_doctor_decisions_appointment_id"), table_name="doctor_decisions")
    op.drop_table("doctor_decisions")
    op.drop_index(op.f("ix_doctor_availability_doctor_id"), table_name="doctor_availability")
    op.drop_table("doctor_availability")


def _set_patient_rule(table: str, nullable: bool, ondelete: str) -> None:
    """Replace the table's patient_id foreign key, and make the column optional or required."""
    foreign_key = op.f(f"fk_{table}_patient_id_patients")
    op.drop_constraint(foreign_key, table, type_="foreignkey")
    op.alter_column(table, "patient_id", existing_type=sa.Integer(), nullable=nullable)
    op.create_foreign_key(
        foreign_key, table, "patients", ["patient_id"], ["user_id"], ondelete=ondelete
    )
