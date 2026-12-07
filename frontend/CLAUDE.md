@AGENTS.md

# HIS Frontend — Rules

Next.js (App Router) + Tailwind CSS + TypeScript.
The project-wide rules in `../CLAUDE.md` always apply. This file adds the frontend details.

## Folder map

Lines marked `(example)` don't exist yet — they show where new work goes.

```
src/
├── app/                  ROUTES ONLY. Folders = URLs. Pages stay thin.
│   ├── layout.tsx        Root layout (html, body, font)
│   ├── globals.css       Tailwind + theme colors (the only CSS file)
│   ├── page.tsx          "/" → redirects to /dashboard
│   ├── login/            (example) Pages WITHOUT the sidebar go directly in app/
│   └── (main)/           Pages WITH the sidebar ("(main)" is not part of the URL)
│       ├── layout.tsx    App shell: sidebar + content area
│       ├── loading.tsx   One loading state for every page inside the shell
│       ├── dashboard/    Start page
│       └── patients/     (example) one folder per screen → /patients
│
├── components/           SHARED UI — knows nothing about hospital data
│   ├── ui/               Building blocks: Button, Input, Card, Badge, DataTable, PageHeader
│   └── layout/           App shell parts: Sidebar, SidebarNav
│
├── modules/              ONE FOLDER PER HIS MODULE (auth, patients, appointments, …)
│   └── patients/         (example)
│       ├── types.ts      Data shapes (Patient, PatientStatus)
│       ├── api.ts        All data access for this module (getPatients, …)
│       ├── mock-data.ts  Fake data used by api.ts until the backend exists
│       ├── actions.ts    Server Actions for forms, only if the module has forms
│       └── components/   UI that knows about patients (PatientsTable, …)
│
├── config/               App-wide settings (app name, sidebar links)
└── lib/                  Small shared helpers used by 2+ modules (cn, …)
```

## Where does my code go?

| I am writing…                                   | Put it in                         |
| ----------------------------------------------- | --------------------------------- |
| A new screen with the sidebar                   | `app/(main)/<name>/page.tsx`      |
| A screen without the sidebar (e.g. login)       | `app/<name>/page.tsx`             |
| A generic UI piece (button, card, table)        | `components/ui/`                  |
| UI that knows about a module's data             | `modules/<module>/components/`    |
| Fetching data                                   | `modules/<module>/api.ts`         |
| What happens when a form is submitted           | `modules/<module>/actions.ts`     |
| A type for a module's data                      | `modules/<module>/types.ts`       |
| A helper used by 2+ modules (dates, text)       | `lib/`                            |
| A list or setting used across the app           | `config/`                         |

**Shared vs. module:** start code inside its module. Move it to `components/ui` or `lib`
only when a second module needs it — and then delete the old copy.

## Pages (`app/`)

- A page does three things only: read the URL, call `api.ts`, render components.
- No mock data, no fetch calls, no large JSX blocks inside a page.
- Pages that read `params` or `searchParams` are covered by `(main)/loading.tsx`.
  (Cache Components is on — URL data must sit inside a Suspense boundary.)

## Components

- One component per file. File name = component name (`PatientsTable.tsx`).
- Named exports (`export function PatientsTable`). Default exports only for Next.js
  files (`page.tsx`, `layout.tsx`, `loading.tsx`).
- Server Components by default. Add `"use client"` only when the component needs
  state, effects, or browser APIs — and keep that component small.
- Props are typed with a `type …Props` right above the component.

## Data

- Every module reads/writes data through its own `api.ts` and nothing else.
- `api.ts` functions are `async` and return typed data. Today they read `mock-data.ts`;
  when the backend is ready, only `api.ts` changes — pages and components stay the same.

## Styling

- Tailwind classes only. `globals.css` is the only CSS file.
- Use the theme color `primary` (`bg-primary-600`, `text-primary-700`) — never hard-coded hex.
  Change the brand color once in `globals.css`.
- The same group of classes in two places → make a component in `components/ui/`.

## Naming

| Thing                    | Style        | Example                    |
| ------------------------ | ------------ | -------------------------- |
| Component file           | PascalCase   | `PatientsTable.tsx`        |
| Other files              | kebab-case   | `mock-data.ts`             |
| Route folders (URLs)     | kebab-case   | `app/(main)/lab-results/`  |
| Functions                | verb first   | `getPatients`, `formatDate`|
| Types                    | PascalCase   | `Patient`, `AppointmentStatus` |

- Imports always use the `@/` alias (`@/components/ui/Button`), never `../../`.

## Adding a new module (checklist)

1. `modules/<name>/types.ts` — the data shape.
2. `modules/<name>/mock-data.ts` + `api.ts` — the data access.
3. `modules/<name>/components/` — the module's tables/forms, built from `components/ui`.
4. `app/(main)/<name>/page.tsx` — a thin page that uses the above.
5. Add the link to `config/navigation.ts`.

## Commands

```
npm run dev     # start dev server → http://localhost:3000
npm run build   # production build (also type-checks)
npm run lint    # ESLint
```
