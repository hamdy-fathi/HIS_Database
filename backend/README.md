# HIS — Backend

Hospital Information System API. Built with Python and FastAPI.

## Run it

Install [uv](https://docs.astral.sh/uv/) once, then:

```bash
uv sync                 # installs Python 3.14 + dependencies
cp .env.example .env    # local settings
uv run fastapi dev      # http://localhost:8000/docs
```

## Database

After pulling new tables, update your database once. Pick **one** way:

```bash
# A. With Alembic (needs alembic.ini)
uv run alembic upgrade head

# B. With SQL, when you already have the Phase 1 tables. Your data stays
psql -U postgres -d HIS -v ON_ERROR_STOP=1 -f database/phase-2-migration.sql

# B2. With SQL, when you ran phase-2-migration.sql before 22 Dec 2026. Your data stays
psql -U postgres -d HIS -v ON_ERROR_STOP=1 -f database/doctor-hours-and-decisions.sql

# C. With SQL, on an empty database. Creates everything
psql -U postgres -d HIS -v ON_ERROR_STOP=1 -f database/schema.sql
```

Not sure which one? Run `SELECT version_num FROM alembic_version;` on your database:
`5d3a5cf8903d` → A or B, `073cd3047c94` → A or B2, `0779e59af958` → already up to date.

If `alembic upgrade head` stops with `relation "doctor_availability" already exists`, your database
already has these changes (from the Phase 2 migration as it was on 21–22 Dec). Then run
`uv run alembic stamp head` once: it only records the version and changes no table.

Diagrams (open them in [draw.io](https://app.diagrams.net)):

- [`docs/renal-department-er-diagram-implemented.drawio`](docs/renal-department-er-diagram-implemented.drawio) — every table, with its primary and foreign keys
- [`docs/renal-department-erd-chen-implemented.drawio`](docs/renal-department-erd-chen-implemented.drawio) — the design, in Chen notation

## API reference

All endpoints, responses and error codes for the frontend: [`docs/api-endpoints.md`](docs/api-endpoints.md)

## Google Calendar sync (optional)

Visits are copied into each doctor's Google Calendar once the server has a Google key.
Without it the sync is simply off. Setup and demo: [`docs/google-calendar-setup.md`](docs/google-calendar-setup.md)

## Before you write code

Read the rules — they explain the folder structure and where every kind of file goes:

1. [`../CLAUDE.md`](../CLAUDE.md) — project-wide rules
2. [`CLAUDE.md`](CLAUDE.md) — backend folder map, module layers, naming, and the "add a new module" checklist
