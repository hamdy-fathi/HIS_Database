# HIS — Frontend

Hospital Information System frontend. Built with Next.js (App Router), Tailwind CSS and TypeScript.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000, needs the backend (../backend) and NEXT_PUBLIC_API_URL
```

## Show it without the backend (made-up data)

```bash
npm run mock         # http://localhost:3100
npm run mock:start   # the same as a production build: slower to start, faster pages. Best for a live demo
```

Everything works on made-up data, Phase 1 and Phase 2. The login page lists the four sign-ins:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@his.example` | `demo1234` |
| Doctor | `doctor@his.example` | `demo1234` |
| Reception | `staff@his.example` | `demo1234` |
| Patient | `patient@his.example` | `demo1234` |

What you add, edit or delete **resets when you stop the server**. These accounts exist only in mock mode.
On the real API (`npm run dev`) the Phase 2 screens stay hidden until their endpoints exist; how to
connect one is in [`CLAUDE.md`](CLAUDE.md), under "Mock mode".

## Before you write code

Read the rules — they explain the folder structure and where every kind of file goes:

1. [`../CLAUDE.md`](../CLAUDE.md) — project-wide rules
2. [`CLAUDE.md`](CLAUDE.md) — frontend folder map, naming, and the "add a new module" checklist
