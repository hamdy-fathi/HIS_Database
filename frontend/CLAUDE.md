@AGENTS.md

# HIS Frontend — Rules

Next.js (App Router) + Tailwind CSS + TypeScript.
The project-wide rules in `../CLAUDE.md` always apply. This file adds the frontend details.

## Folder map

```
src/
├── app/                  ROUTES ONLY. Folders = URLs. Pages stay thin.
│   ├── layout.tsx        Root layout (html, body, font, the script that applies light/dark before paint)
│   ├── globals.css       Tailwind + light/dark colour tokens + motion (the only CSS file)
│   ├── page.tsx          "/" → the public home page (tour, services, doctors, record, team, contact last)
│   ├── not-found.tsx     An address that matches no page
│   ├── icon.svg          The favicon: the kidney mark on brick
│   ├── login/, register/, claim-login/, forgot-password/
│   │                     Pages WITHOUT the app header go directly in app/
│   ├── mock-files/       Serves uploaded files in mock mode only (404 on the real API)
│   └── (main)/           Pages WITH the app header ("(main)" is not part of the URL)
│       ├── layout.tsx    App shell: the header of hanging signs + content area
│       ├── loading.tsx   One loading state for every page inside the shell (also error, forbidden, not-found)
│       ├── @scene/       Parallel route: a strip of room drawn into the header between the signs
│       │                 (patients = the waiting room, dialysis = the treatment room, default = none).
│       │                 Never add a catch-all here: it makes /login and /register 404.
│       │                 components/layout/HeaderScene.tsx decides on which pages it shows.
│       └── patients/     one folder per screen → /patients, /patients/new, /patients/[id], …/edit, …/account
│                         (also appointments, calendar, dialysis, operations, doctors, staff, inquiries,
│                         dashboard, the doctor's own my-profile, and the patient's own area: my-record, book-visit)
│
├── components/           SHARED UI — knows nothing about hospital data
│   ├── ui/               Building blocks. Forms: Button, Input, Select, Textarea, FormField, ChoiceGroup,
│   │                     DateOfBirthField, PhotoField, FormErrorSummary, ErrorMessage, SubmitButton, FormActions.
│   │                     Layout: PageColumns (main + side column), FormColumns (two equal halves), Carousel.
│   │                     Pages: PageHeader, DataTable, RowLink, Pagination, SearchForm, ViewTabs, DetailList,
│   │                     DetailGrid, Board, BoardSection, StatusTag, PersonPhoto, NumberPlate, StatePanel,
│   │                     NoResultsPanel, NotFoundPanel, PageSkeleton.
│   │                     Messages: Dialog, ConfirmButton, Notice, Toast, StatusToast (reads ?done=).
│   │                     Identity: Icon, HangingSign, KidneyMark (the logo mark), Logo, ThemeSwitch
│   ├── illustrations/    The drawing kit, SVG parts drawn inside an <svg>: Person, Chair, Doors, Plant,
│   │                     ArchWindow, Desk, DepartmentSign, RoomWalls, TreatmentBay
│   ├── layout/           App shell parts: AppHeader, NavigationSigns, DirectoryMenu (the Menu on small
│   │                     screens), HeaderScene
│   └── landing/          The home page at "/": LandingHeader, LandingTour + TourRoom and its four scenes,
│                         LandingServices, LandingDoctors, LandingContact,
│                         LandingTeam, LandingNight, LandingFooter
│
├── modules/              ONE FOLDER PER HIS MODULE: auth, patients, patient-files, appointments (with the
│   │                     calendar), dialysis, operations, doctors, staff, contact-inquiries, dashboard
│   ├── auth/             Sign-in, registration, sessions
│   │   ├── permissions.ts  WHO MAY DO WHAT, and on which server (api / mock): requireAccess(), can(),
│   │   │                     isAvailable() all read it
│   │   └── components/ProtectedPage.tsx  The lock around every page in (main)
│   └── patients/         Every module has the same files; it has only the ones it needs:
│       ├── types.ts      Data shapes (Patient, PatientInput)
│       ├── api.ts        All data access for this module
│       ├── actions.ts    Server Actions for forms
│       ├── validation.ts Form validation
│       ├── labels.ts     Words and icons for the statuses (in the modules that have statuses)
│       ├── list-url.ts   Builds/reads the module's URLs, so links return people to where they were (or urls.ts)
│       ├── history.ts    Only here: a patient's merged history (visits, sessions, operations, files)
│       ├── record.ts     Only here: the eight details of a record and how complete one is
│       ├── waiting-room.ts  Only here: the browser event that tells the waiting room a patient is leaving
│       ├── sample-patient.ts  Only here: made-up patients for the home page's waiting room
│       └── components/   UI that knows about patients (PatientsTable, RecordKidney, PatientHistory, …)
│
├── mocks/                THE MADE-UP DATA, all of it. Used only by the modules' api.ts (see "Mock mode")
│   ├── mode.ts           isMockMode: the one switch
│   ├── tables.ts         Row types with the database's own names (snake_case, same enums)
│   ├── seed*.ts          The people, visits, dialysis and operations, dated relative to today
│   └── database.ts       Holds the rows in memory; throws when mock mode is off
│
├── config/               App-wide settings (app name, navigation signs, contact details, services, theme, team)
├── lib/                  Small shared helpers used by 2+ modules: cn, dates (hospital time), form-data, initials,
│                         person-figure (how a person is drawn), person-validation (also STAFF_AGE, DOCTOR_AGE),
│                         photo, search (matchesWords, until the backend searches),
│                         submit-without-reset, api-client (apiFetch, fetchEveryPage + login cookies)
└── proxy.ts              Runs before every request: swaps an expired access token for a new one
```

## Where does my code go?

| I am writing…                                   | Put it in                         |
| ----------------------------------------------- | --------------------------------- |
| A new screen with the app header                | `app/(main)/<name>/page.tsx`      |
| A screen without the app header (e.g. login)    | `app/<name>/page.tsx`             |
| A generic UI piece (button, sign, table)        | `components/ui/`                  |
| A generic drawing (a person, a door, a chair)   | `components/illustrations/`       |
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
- Every page in `(main)` is a plain function (not `async`) that wraps its `…View` in
  `<ProtectedPage permission="…">` and passes it the `params` / `searchParams` promises
  (see `patients/page.tsx`). It checks the role and holds the loading state.
- A list opens on ALL its data. Filters and tabs (dates, status, search, "Planned") only narrow it when
  someone picks them; an "All" tab comes first. A link may open a list pre-filtered when it says so
  (the dashboard's "Dialysis today").
- Hiding a link is not protection: each Server Action also calls `requireAccess("…")` first, and
  links and buttons ask `can(user, "…")` with the same permission.
- Cache Components and Partial Prefetching are on, so URL data and the clock need a Suspense boundary:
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

## Mock mode

`npm run mock` runs the whole app on made-up data, without the backend or a database. `npm run dev`
always uses the real API: mock accounts do not exist there and the mock database refuses to open.

- `api.ts` is the only place that touches the made-up data (other files may read `isMockMode`). Each
  function starts with `if (isMockMode) { … }` and keeps the real `apiFetch` call below it.
- Every permission in `auth/permissions.ts` says where it works: `api` (the real backend) and `mock`
  (the made-up data). `isAvailable()` picks the one for this server, and `can()` / `requireAccess()`
  check it, so a screen whose data the server doesn't have has no sign and its page is "not found".
  An entry may add `apiRoles`: the roles the real API allows when they differ from the mock's, which
  `isAllowed()` (and so `can()` / `requireAccess()`) uses on the real API.
  - On the real API nothing runs on made-up data. The staff list / edit, reception-made patient logins
    (`/patients/{id}/account`) and deleting a patient file are on the API too.
  - A patient's profile is on the API: the whole history (visits, decisions, dialysis sessions,
    operations, files from `/patients/{id}/...`), the files with their downloads, and uploads
    (`uploadPatientFiles`, 10 MB like photos). A history entry links only where `can()` allows. A
    decision says "Not booked yet" or "Booked"; an open one links reception to the form that books it.
  - Operations are on the API: the list, one operation (`GET /operations/{id}`; the old `?patient=` in
    its URLs is no longer read), and booking one from a doctor's decision (the patient books their own
    at `/my-record/operation`). The API's edit page has a form for each change (`operations/changes.ts`):
    a doctor of the team and the admin record the result and add or remove doctors; they and reception
    rename it; reception and the admin move the time. Mock mode edits everything in one form.
  - The schedule and operation forms offer the chosen patient's open decisions (`DecisionPicker`).
  - Dialysis is on the API: every session (`/dialysis`, filtered by `?from= &to= &status= &q=`), the
    schedules list and a schedule's page; recording a session (complete, missed, cancel; its URL carries
    `?date=` because the API has no GET for one session) with the patient's last session beside it;
    making a schedule from a doctor's decision, and ending one.
    The patient chooses the days of their own dialysis decision (`/my-record/dialysis`), and My record
    shows their schedule (`/patients/me/dialysis-schedules`). Still mock only: the machines.
  - The admin may do anything a doctor may: complete a visit, book its follow-up, decide on treatment,
    record dialysis sessions and run an operation's team, on any visit or operation.
  - The dashboard reads `GET /dashboard` in one request; mock mode counts the same figures itself.
  - Screens only the API has (doctor decisions, weekly hours, calendar link, `my-profile`, claim a
    login, forgot password, the patient's dialysis days and operation date) are `mock: false`,
    or check `isMockMode` for small things.
- To connect a mock-only screen: write the real call below the mock branch in its `api.ts`, then set
  `api: true` for its permission.
- After a change, actions call `revalidatePath("/", "layout")` and redirect with `?done=…`, which
  `StatusToast` turns into the message.
- Forms use `onSubmit={submitWithoutReset(formAction)}`, so a failed save keeps every field.

## Styling

The design is "Rooms": the department drawn as a place. `DESIGN.md` describes it in full.

- Tailwind classes only. `globals.css` is the only CSS file.
- Page width comes from `page-column` in the app layout. Inside it a page uses the full width, `PageColumns`, or
  `FormColumns`. Never put a `max-w-*` column on the left with nothing beside it (see "Page layout" in `DESIGN.md`).
- Two colour modes, light and dark, from the same tokens: `globals.css` sets the light values in
  `@theme static` and the dark ones under `[data-theme="dark"]`. Use the token classes (`bg-page`,
  `text-ink`, `text-muted`, `bg-key`, `bg-zebra`, `bg-highlight`, `text-danger`, `bg-wall`, …), never
  hard-coded hex, and never Tailwind's own palette (`slate-*`, `red-*`), which would not change in dark mode.
- Drawings use the illustration tokens as `var(--color-…)` in SVG fills and strokes (`--color-navy`,
  `--color-door`, `--color-skin-1`…). They stay the same in both modes; walls and floors use the
  room tokens (`--color-wall`, `--color-dado`…), which change at night.
- Fonts: Mada for reading (the default), Reem Kufi (`font-display`) for titles, signs and IDs.
  No colour changes partway through a heading or a wrapped line.
- The logo is `KidneyMark` (a solid kidney with a doorway, one colour). A record is `RecordKidney`
  (eight parts and a count). Never mix the two.
- Charts are Recharts, only in `modules/dashboard/components`. Shared props are in `chart-style.ts`, colours are the
  `--color-chart-*` tokens, and each chart comes with a `ChartTable` for screen readers. `react-is` is in `package.json` only because
  Recharts needs it: keep it on the same version as `react`.
- Navigation is `HangingSign`s. Patient IDs sit on a brick `NumberPlate`. The `keyline` utility draws
  the line inside the edge of buttons, signs and plates; `hang` draws a sign's rods.
- Motion: `animate-rise`, `animate-fade`, `animate-pop`, `animate-part` (a kidney part filling),
  `animate-plate` (an ID plate dropping in), `animate-sway`, `animate-door-open`, `animate-arrive`,
  and the `--ease-swing`, `--ease-snap`, `--ease-out-soft` easings. Animations never delay a click,
  a link or a server action. Reduced motion turns them off; every state still lands.
- Icons come from `components/ui/Icon.tsx` (one stroke style). Never paste icon SVGs or use emoji as icons;
  drawings belong in `components/illustrations/`.
- Build hierarchy with type first: a bold name, regular text, muted secondary text (`text-muted`).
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
4. `app/(main)/<name>/page.tsx` — a thin page: `ProtectedPage` around the module's `…View`.
5. Add its permissions to `modules/auth/permissions.ts` and its link to `config/navigation.ts`.

## Commands

```
npm run dev     # start dev server → http://localhost:3000 (needs the backend)
npm run mock    # made-up data, no backend → http://localhost:3100 (sign-ins are on the login page)
npm run mock:start   # the same as a production build: use it for a live demo
npm run build   # production build (also type-checks)
npm run lint    # ESLint
```
