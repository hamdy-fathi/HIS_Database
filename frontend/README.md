# HIS — Frontend

Hospital Information System frontend. Built with Next.js (App Router), Tailwind CSS and TypeScript.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
```

## Demo login (mock data)

There is no backend yet: data lives in the Next.js server's memory (`src/modules/*/mock-data.ts`).

- Email: `staff@example.test`
- Password: `password123`

Patients you add, edit or delete, and the login session, **reset when the dev server restarts**.
When the FastAPI backend is ready, only `src/modules/*/api.ts` changes.

## Before you write code

Read the rules — they explain the folder structure and where every kind of file goes:

1. [`../CLAUDE.md`](../CLAUDE.md) — project-wide rules
2. [`CLAUDE.md`](CLAUDE.md) — frontend folder map, naming, and the "add a new module" checklist
