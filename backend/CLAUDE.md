# HIS Backend — Rules

Python + FastAPI, managed with `uv`.
The project-wide rules in `../CLAUDE.md` always apply. This file adds the backend details.

## Folder map

Lines marked `(example)` don't exist yet — they show where new work goes.

```
backend/
├── pyproject.toml        Dependencies + tool settings (ruff, pytest, fastapi)
├── .env.example          Every setting the app reads. Copy to .env (never commit .env)
├── app/
│   ├── main.py           Creates the app and registers every module's router. Nothing else.
│   ├── core/             SHARED — used by 2+ modules, knows nothing about one module
│   │   ├── config.py     Settings read from .env
│   │   ├── database.py   (example) database connection, once the database is chosen
│   │   └── security.py   (example) password hashing / tokens, for the auth module
│   └── modules/          ONE FOLDER PER HIS MODULE — same names as frontend/src/modules
│       └── patients/     (example)
│           ├── router.py   HTTP endpoints only
│           ├── schemas.py  Request / response shapes (Pydantic)
│           ├── service.py  Business logic
│           └── models.py   Database tables, once the database is chosen
└── tests/                Mirrors app/: tests/modules/patients/test_router.py, …
```

## Where does my code go?

| I am writing…                                    | Put it in                          |
| ------------------------------------------------ | ---------------------------------- |
| A new endpoint (URL)                             | `app/modules/<module>/router.py`   |
| The shape of data sent to / returned by the API  | `app/modules/<module>/schemas.py`  |
| A business rule or calculation                   | `app/modules/<module>/service.py`  |
| A database table                                 | `app/modules/<module>/models.py`   |
| A new setting (URL, secret, limit)               | `app/core/config.py` + `.env.example` |
| Code needed by 2+ modules                        | `app/core/`                        |

**Shared vs. module:** start code inside its module. Move it to `app/core/` only when a
second module needs it — and then delete the old copy.

## The three layers of a module

A request always flows in one direction: **router → service → models**.

- **router.py** — reads the request, calls the service, returns a schema.
  No business logic, no database queries here.
- **service.py** — the real work (rules, checks, calculations, database access).
  Knows nothing about HTTP: no `Request`, no status codes.
- **schemas.py** — Pydantic classes that describe the data going in and out.
- A module may import another module's **service**, never its router.

## Naming

| Thing                       | Style            | Example                                   |
| --------------------------- | ---------------- | ----------------------------------------- |
| Files, folders, functions   | snake_case       | `service.py`, `get_patient_by_id`         |
| Classes                     | PascalCase       | `PatientCreate`                           |
| Constants                   | UPPER_SNAKE_CASE | `MAX_PAGE_SIZE`                           |
| Schemas                     | `<Thing><Use>`   | `PatientCreate`, `PatientUpdate`, `PatientRead` |
| Endpoint functions          | verb + noun      | `list_patients`, `create_patient`         |
| URLs                        | plural, kebab-case | `/api/patients`, `/api/lab-results`     |

- Every function has type hints for its arguments and return value.
- Imports are absolute (`from app.core.config import settings`), never relative (`from ..`).
- Settings come only from `app.core.config.settings` — never `os.environ` elsewhere.

## Adding a new module (checklist)

1. Create `app/modules/<name>/` with `__init__.py`, `schemas.py`, `service.py`, `router.py`.
2. In `router.py`: `router = APIRouter(prefix="/<name>", tags=["<Name>"])`.
3. Register it in `app/main.py`: `app.include_router(<name>_router, prefix="/api")`.
4. Add tests in `tests/modules/<name>/`.

## Commands

```
uv sync                 # install dependencies (first time / after pulling)
uv run fastapi dev      # start dev server → http://localhost:8000/docs
uv run pytest           # run tests
uv run ruff check       # lint
uv run ruff format      # auto-format code
uv add <package>        # add a dependency (never pip install)
```
