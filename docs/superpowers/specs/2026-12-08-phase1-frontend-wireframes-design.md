# Phase 1 Frontend — Wireframe Screens (Design)

Date: 2026-12-08
Source: `Hospital Information System Project.pdf`, Phase 1 section.

## Intent

Build every screen Phase 1 needs, working end to end against mock data, as
unstyled wireframes. Styling comes later; the FastAPI backend comes later.
The goal is a frontend whose behaviour already matches the Phase 1 statement,
so that switching to FastAPI only changes each module's `api.ts`.

## Goals (Phase 1, from the statement)

1. **Log in / log out.** Staff sign in and out. Patient screens and actions
   require sign-in. Logout ends the session.
2. **Register a patient.** Name, date of birth, contact info. Validated.
   Saved with a unique patient ID.
3. **Upload a photo** during registration; it is stored and linked to the patient.
4. **View patients** in a paginated table with photo thumbnails. Photos still
   show after a page refresh.
5. **Edit a patient.**
6. **Delete a patient** after a confirmation; the table updates.

## Non-goals

- **Anything from Phase 2** — appointments, patient profile/history, doctor
  profile, calendar sync, roles/permissions, user registration, public home
  page, contact form, admin dashboard. (User decision: do not touch Phase 2.)
- The FastAPI backend and real database.
- Visual design: colors, brand, polish.

## Anti-goals

- Mock code leaking outside `api.ts` / `mock-data.ts` (would make the FastAPI
  switch touch pages and components).
- A patient action that works without being signed in.

## Constraints

- Project rules in `CLAUDE.md` and `frontend/CLAUDE.md` (folder map, thin pages,
  data only through `api.ts`, one component per file, `@/` imports).
- Next.js 16.5 with Cache Components on — APIs differ from older Next.js; the
  bundled docs in `node_modules/next/dist/docs/` are read before use.
- Mock data lives in the Next.js server's memory: it survives page refreshes,
  resets when the dev server restarts.

## Approaches (picked: A)

- **A. In-memory on the server (picked).** Seed array in `mock-data.ts`,
  changed by Server Actions; photos kept with the record. Simplest, nothing on
  disk, easy to delete later. Resets on dev-server restart.
- **B. JSON file + photos in `public/uploads/`.** Survives restarts, but more
  throwaway code and fake files in the repo.
- **C. Browser localStorage.** Bypasses `api.ts` and server rendering; the
  FastAPI switch would touch components. Rejected.

## Design

### Wireframe meaning (my call)

Screens use plain HTML elements (`form`, `label`, `input`, `table`, `button`,
`a`) with browser-default look. The only Tailwind classes allowed are
structural ones needed to make a screen readable (spacing, a table border,
thumbnail size) — no colors, no `primary-*`, no shadows or rounding. The
already-styled shared components (`Button`, `Input`, `Card`, `Badge`) are left
untouched and unused for now; `DataTable` and `PageHeader` are reused because
they are purely structural.

### Screens and routes

| URL                    | Shell      | What it shows |
| ---------------------- | ---------- | ------------- |
| `/`                    | —          | Redirects to `/patients` |
| `/login`               | no sidebar | Email, password, "Log in". Error: "Wrong email or password." Signed-in users are redirected to `/patients`. |
| `/patients?page=N`     | sidebar    | "Register patient" link; table: Photo, ID, Name, Date of birth, Phone, Email, Actions (Edit, Delete); "Page N of M" with Previous / Next links. |
| `/patients/new`        | sidebar    | Patient form, empty. Save → back to `/patients`. |
| `/patients/[id]/edit`  | sidebar    | Patient form, filled in, current photo shown; optional new photo. Save → back to `/patients`. Unknown id → 404. |

The shell (`(main)/layout.tsx`) adds a top line with the signed-in staff
member's name and a "Log out" button.

The existing `/dashboard` placeholder is removed: a statistics dashboard is
Phase 2, and Phase 1 has no start page other than the patient list. The
sidebar link becomes "Patients".

### Patient form fields and validation (my calls)

Validated on the server in the Server Action (the source of truth), plus
HTML attributes (`required`, `type="email"`, `max`) for quick feedback.
Errors show next to each field.

| Field          | Rule |
| -------------- | ---- |
| Full name      | Required, 2–100 characters, trimmed. |
| Date of birth  | Required, a real date, not in the future, not more than 130 years ago. |
| Phone          | Required, 7–15 digits; `+`, spaces and dashes allowed. |
| Email          | Optional; valid email format if given. |
| Photo          | Optional; JPEG, PNG or WebP; max 2 MB. On edit, empty = keep current photo. |

Patient ID: a number assigned by `api.ts`, starting after the seed data's
highest ID; never reused after a delete.

### Data access (shape kept for FastAPI)

`modules/patients/api.ts`
- `getPatients({ page })` → `{ patients, page, totalPages }` (10 per page;
  an out-of-range page is clamped to the nearest valid one)
- `getPatientById(id)` → `Patient | null`
- `createPatient(input, photo: File | null)` → `Patient`
- `updatePatient(id, input, photo: File | null)` → `Patient`
- `deletePatient(id)` → `void`

`Patient`: `id`, `fullName`, `dateOfBirth` (ISO date string), `phone`,
`email` (or null), `photoUrl` (or null).

In the mock, an uploaded photo is turned into a `data:` URL and stored as
`photoUrl`, so `<img src={patient.photoUrl}>` works after refresh. With
FastAPI, `photoUrl` becomes a real URL the backend serves; components don't
change. Patients without a photo show a "No photo" placeholder box.

`modules/auth/api.ts`
- `logIn(email, password)` → `Staff | null` (creates a session)
- `logOut()` (removes the session)
- `getCurrentStaff()` → `Staff | null`
- `requireStaff()` → `Staff`, otherwise redirects to `/login`

Mock: one demo account (`staff@example.test` / `password123`, documented in
`frontend/README.md`, not on the page). Sessions are a random token in an
httpOnly, SameSite=Lax cookie, mapped to the staff member in server memory.
Logout deletes both.

Mock stores are kept on `globalThis` so they survive dev hot-reloads.

### Requiring sign-in

Every patient page **and** every patient Server Action calls `requireStaff()`
itself — actions are callable endpoints, so a page-level check alone is not
enough. (Whether a `proxy.ts` redirect is also worth adding is left to the
builder after reading the Next.js 16 docs; it is not relied on for security.)

### Delete confirmation

A small client `DeletePatientButton` asks with the browser's confirm dialog,
then calls the delete Server Action, which revalidates `/patients` so the row
disappears. If the last row on the last page is deleted, the clamped page
shows the previous page.

### Files

```
src/app/
├── page.tsx                         redirect → /patients
├── login/page.tsx
└── (main)/
    ├── layout.tsx                   + staff name, LogoutButton
    └── patients/
        ├── page.tsx
        ├── new/page.tsx
        └── [id]/edit/page.tsx
src/modules/
├── auth/
│   ├── types.ts  mock-data.ts  api.ts  actions.ts
│   └── components/  LoginForm.tsx  LogoutButton.tsx
└── patients/
    ├── types.ts  mock-data.ts  api.ts  actions.ts   (validation lives in actions.ts)
    └── components/  PatientsTable.tsx  PatientForm.tsx  DeletePatientButton.tsx
                     PatientPhoto.tsx  PatientsPagination.tsx
src/config/navigation.ts             Dashboard → Patients
next.config.ts                       Server Action body limit raised for 2 MB photos
```

Seed data: about 25 patients (so there are 3 pages), a few with no photo.

## Left to the builder

- Exact Next.js 16 APIs (cookies, Server Action body-size option name,
  `useActionState`, Suspense needs under Cache Components) — read the bundled docs.
- Whether to add `proxy.ts` as an extra redirect layer.
- Seed names and values.

## Known limits (accepted)

- Data and sessions reset when the dev server restarts.
- After a failed validation the browser clears the chosen photo file; the user
  picks it again.
