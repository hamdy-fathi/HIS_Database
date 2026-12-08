@AGENTS.md

# HIS Frontend — Rules

Next.js (App Router) + Tailwind CSS + TypeScript.
The project-wide rules in `../CLAUDE.md` always apply. This file adds the frontend details.

## Folder map

Lines marked `(example)` don't exist yet — they show where new work goes.

```
src/
├── app/                  ROUTES ONLY. Folders = URLs. Pages stay thin.
│   ├── layout.tsx        Root layout (html, body, font, the script that applies light/dark before paint)
│   ├── globals.css       Tailwind + light/dark colour tokens + motion (the only CSS file)
│   ├── page.tsx          "/" → landing page (what HIS is + staff sign-in)
│   ├── login/            Pages WITHOUT the sidebar go directly in app/
│   └── (main)/           Pages WITH the sidebar ("(main)" is not part of the URL)
│       ├── layout.tsx    App shell: sidebar + logout bar + content area
│       ├── loading.tsx   One loading state for every page inside the shell
│       └── patients/     one folder per screen → /patients, /patients/new, /patients/[id]/edit
│
├── components/           SHARED UI — knows nothing about hospital data
│   ├── ui/               Building blocks: Button, Input, Select, FormField, ErrorMessage, Card, DataTable, PageHeader,
│   │                     Icon, SubmitButton, PageSkeleton, StatePanel, ThemeSwitch, HeartbeatLine, BrandHeadline,
│   │                     Toast (Badge is unused)
│   ├── layout/           App shell parts: Sidebar, SidebarNav, AppIdentity
│   └── landing/          Sections of the landing page at "/" (LandingHero, LandingStats, LandingSteps,
│                         LandingStack, LandingTeam, LandingSignIn, LandingFooter, LandingSectionTitle)
│
├── modules/              ONE FOLDER PER HIS MODULE (auth, patients, appointments, …)
│   ├── auth/             Staff login, sessions, requireStaff()
│   └── patients/
│       ├── types.ts      Data shapes (Patient, PatientStatus)
│       ├── api.ts        All data access for this module: calls the backend's /patients endpoints
│       ├── actions.ts    Server Actions for forms, only if the module has forms
│       ├── validation.ts Form validation, only if the module has forms
│       ├── format.ts     Display helpers used only by this module (dates, ages)
│       ├── list-url.ts   Builds/reads the list URL (?page=&updated=) so links return staff to where they were
│       ├── sample-patient.ts  Made-up records for the landing page's previews
│       └── components/   UI that knows about patients (PatientsTable, …)
│
├── config/               App-wide settings (app name, sidebar links, theme storage key, team)
├── lib/                  Small shared helpers used by 2+ modules (cn, initials, api-client: apiFetch + login cookies)
└── proxy.ts              Runs before every request: swaps an expired access token for a new one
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
- Cache Components and Partial Prefetching are on, so URL data and the clock need a Suspense boundary:
  - A page that reads `params` / `searchParams` passes the promise to a `…View` component in its
    module and renders it inside `<Suspense fallback={<PageSkeleton />}>` (see `patients/page.tsx`).
  - Reading today's date in a Server Component: `await io()` (from `next/cache`) first, inside a
    component wrapped in `<Suspense>` (see `PatientAge.tsx`).

## Components

- One component per file. File name = component name (`PatientsTable.tsx`).
- Named exports (`export function PatientsTable`). Default exports only for Next.js
  files (`page.tsx`, `layout.tsx`, `loading.tsx`).
- Server Components by default. Add `"use client"` only when the component needs
  state, effects, or browser APIs — and keep that component small.
- Props are typed with a `type …Props` right above the component.

## Data

- Every module reads/writes data through its own `api.ts` and nothing else.
- `api.ts` functions are `async` and return typed data. They call the FastAPI backend with
  `apiFetch` (`lib/api-client.ts`) from the server, and turn its snake_case JSON into camelCase types.
- The endpoints, bodies and errors are in `backend/docs/api-endpoints.md`. Its URL is
  `NEXT_PUBLIC_API_URL` in `.env` (`http://localhost:8000`; open the app on `localhost`, not 127.0.0.1).

## Styling

- Tailwind classes only. `globals.css` is the only CSS file.
- Two colour modes, light and dark, from the same tokens: `globals.css` sets the light values in `@theme`
  and the dark ones under `[data-theme="dark"]`. Use the token classes (`bg-surface`, `text-ink`,
  `text-muted`, `bg-primary`, `text-primary-text`, `bg-danger-soft`, …) — never hard-coded hex, and never
  Tailwind's own palette (`slate-*`, `red-*`), which would not change in dark mode.
- The look: teal `primary` for actions, deep teal `brand` panels with the dotted texture (`bg-dots`),
  an amber `beacon` for "pending" tags, `danger` for Delete and errors. Font: Archivo; page titles,
  patient IDs and big lettering use expanded capitals (`font-extrabold uppercase font-stretch-expanded`).
  No colour changes partway through a heading or a wrapped line.
- Motion: the `animate-rise`, `animate-fade`, `animate-pop`, `animate-flash` utilities (defined in
  `globals.css`). Keep it short and quiet; nothing loops next to patient data. Reduced motion turns it off.
- Icons come from `components/ui/Icon.tsx` (one stroke style). Never paste SVGs or use emoji as icons.
- Build hierarchy with type first: a bold name, regular text, muted secondary text (`text-muted`).
  Data stays plain text: no pills around an ID, a date or a count. Small tags are for states only
  ("Issued on save", a role). Add a border or a card only to group things that belong together.
- The same group of classes in two places → make a component in `components/ui/`.

## Naming

| Thing                    | Style        | Example                    |
| ------------------------ | ------------ | -------------------------- |
| Component file           | PascalCase   | `PatientsTable.tsx`        |
| Other files              | kebab-case   | `list-url.ts`              |
| Route folders (URLs)     | kebab-case   | `app/(main)/lab-results/`  |
| Functions                | verb first   | `getPatients`, `formatDate`|
| Types                    | PascalCase   | `Patient`, `AppointmentStatus` |

- Imports always use the `@/` alias (`@/components/ui/Button`), never `../../`.

## Adding a new module (checklist)

1. `modules/<name>/types.ts` — the data shape.
2. `modules/<name>/api.ts` — the data access, calling the backend module of the same name.
3. `modules/<name>/components/` — the module's tables/forms, built from `components/ui`.
4. `app/(main)/<name>/page.tsx` — a thin page that uses the above.
5. Add the link to `config/navigation.ts`.

## Commands

```
npm run dev     # start dev server → http://localhost:3000
npm run build   # production build (also type-checks)
npm run lint    # ESLint
```
