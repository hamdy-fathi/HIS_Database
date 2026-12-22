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

# C. With SQL, on an empty database. Creates everything
psql -U postgres -d HIS -v ON_ERROR_STOP=1 -f database/schema.sql
```

Diagrams (open them in [draw.io](https://app.diagrams.net)):

- [`docs/renal-department-er-diagram.drawio`](docs/renal-department-er-diagram.drawio) — every table, with its primary and foreign keys
- [`docs/renal-department-erd-chen.drawio`](docs/renal-department-erd-chen.drawio) — the design, in Chen notation

## API reference

All endpoints, responses and error codes for the frontend: [`docs/api-endpoints.md`](docs/api-endpoints.md)

## Before you write code

Read the rules — they explain the folder structure and where every kind of file goes:

1. [`../CLAUDE.md`](../CLAUDE.md) — project-wide rules
2. [`CLAUDE.md`](CLAUDE.md) — backend folder map, module layers, naming, and the "add a new module" checklist
