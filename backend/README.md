# HIS — Backend

Hospital Information System API. Built with Python and FastAPI.

## Run it

Install [uv](https://docs.astral.sh/uv/) once, then:

```bash
uv sync                 # installs Python 3.14 + dependencies
cp .env.example .env    # local settings
uv run fastapi dev      # http://localhost:8000/docs
```

## API reference

All endpoints, responses and error codes for the frontend: [`docs/api-endpoints.md`](docs/api-endpoints.md)

## Before you write code

Read the rules — they explain the folder structure and where every kind of file goes:

1. [`../CLAUDE.md`](../CLAUDE.md) — project-wide rules
2. [`CLAUDE.md`](CLAUDE.md) — backend folder map, module layers, naming, and the "add a new module" checklist
