# Phase 1 Frontend Wireframes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Unstyled, fully working Phase 1 screens (login/logout, patient list, register, edit, delete) against in-memory mock data.

**Architecture:** Next.js 16 App Router with Cache Components. Two modules (`auth`, `patients`), each with `types.ts`, `mock-data.ts`, `api.ts`, `actions.ts`, `components/`. Pages are thin; every page and Server Action authorizes itself via `requireStaff()`.

**Tech Stack:** Next.js 16.5.1, React 19.3, TypeScript, Tailwind 4 (structural classes only). No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-08-phase1-frontend-wireframes-design.md`

## Global Constraints

- Phase 1 only. Nothing from Phase 2.
- No colors / `primary-*` / shadows / rounding in new code. Structural Tailwind only.
- Data access only through `modules/<name>/api.ts`; mock data only in `mock-data.ts`.
- One component per file, named exports, `@/` imports, `"use client"` only where needed.
- Request-time reads (`cookies()`, `searchParams`, `params`) must sit inside a Suspense boundary (`(main)/loading.tsx` covers pages in the shell; layouts and `/login` wrap their own).
- `requireStaff()` is called **before** any patient data read, so pages are request-time and never prerendered with stale mock data.
- Mock stores live on `globalThis` (survive dev hot reload).
- Photos: JPEG/PNG/WebP, max 2 MB. `experimental.serverActions.bodySizeLimit: '3mb'`.
- Demo login: `staff@example.test` / `password123`.

## Verification (no test framework — project rule: no extra libraries)

Each task ends with `npm run lint` and `npm run build` passing; Task 4 ends with a manual browser walkthrough of every spec goal.

## Review Focus

1. Validation error on register/edit → typed values stay in the form (React 19 resets forms after actions; state must return submitted values as `defaultValue`s).
2. Calling a patient Server Action while logged out → redirected to `/login`, nothing changes.
3. Deleting the only row on the last page → list shows the new last page, not an empty one.
4. `?page=abc`, `?page=-1`, `?page=999` → clamped to a valid page, no crash.
5. `/patients/999/edit` and `/patients/abc/edit` → 404 page.

---

### Task 1: Auth module + login/logout

**Files:**
- Create: `src/modules/auth/types.ts`, `mock-data.ts`, `api.ts`, `actions.ts`, `components/LoginForm.tsx`, `components/LogoutButton.tsx`, `components/CurrentStaffName.tsx`
- Create: `src/app/login/page.tsx`
- Modify: `src/app/(main)/layout.tsx` (top line: staff name + logout, in Suspense)

**Interfaces (produces):**
- `type Staff = { id: number; fullName: string; email: string }`
- `logIn(email: string, password: string): Promise<Staff | null>` — creates session + cookie `his_session` (httpOnly, sameSite lax, path /)
- `logOut(): Promise<void>`
- `getCurrentStaff(): Promise<Staff | null>`
- `requireStaff(): Promise<Staff>` — redirects to `/login` when no valid session
- `logInAction(state: LogInState, formData: FormData): Promise<LogInState>`; `type LogInState = { error: string | null; email: string }`
- `logOutAction(): Promise<void>` → redirect `/login`

- [ ] Implement the files above. Wrong credentials → error "Wrong email or password." with email kept.
- [ ] `/login` redirects signed-in staff to `/patients` (session read inside a Suspense boundary).
- [ ] `npm run lint && npm run build` pass. Commit.

### Task 2: Patients module data + list page

**Files:**
- Create: `src/modules/patients/types.ts`, `mock-data.ts` (25 seed patients, ids 1001–1025, some with `photoUrl: null`), `api.ts`
- Create: `components/PatientsTable.tsx`, `PatientPhoto.tsx`, `PatientsPagination.tsx`, `DeletePatientButton.tsx`
- Create: `src/modules/patients/actions.ts` (delete action only in this task)
- Create: `src/app/(main)/patients/page.tsx`
- Modify: `src/app/page.tsx` (redirect `/patients`), `src/config/navigation.ts` (Patients); Delete: `src/app/(main)/dashboard/`

**Interfaces (produces):**
- `type Patient = { id: number; fullName: string; dateOfBirth: string; phone: string; email: string | null; photoUrl: string | null }`
- `type PatientInput = Omit<Patient, "id" | "photoUrl">`
- `PATIENTS_PER_PAGE = 10`
- `getPatients({ page }: { page: number }): Promise<{ patients: Patient[]; page: number; totalPages: number }>` — clamps page to `1..max(1,totalPages)`, newest ID first
- `getPatientById(id: number): Promise<Patient | null>`
- `createPatient(input: PatientInput, photo: File | null): Promise<Patient>`
- `updatePatient(id: number, input: PatientInput, photo: File | null): Promise<Patient>` — `null` photo keeps the current one
- `deletePatient(id: number): Promise<void>`
- `deletePatientAction(patientId: number): Promise<void>` — `requireStaff()`, delete, `revalidatePath("/patients")`

- [ ] Implement; `page` parsed from `searchParams` (non-numbers → 1).
- [ ] `DeletePatientButton` uses `window.confirm("Delete <name>? This cannot be undone.")`.
- [ ] `npm run lint && npm run build` pass. Commit.

### Task 3: Register + edit form

**Files:**
- Create: `src/modules/patients/components/PatientForm.tsx`
- Modify: `src/modules/patients/actions.ts` (+ `registerPatientAction`, `updatePatientAction`, `validatePatientForm`)
- Create: `src/app/(main)/patients/new/page.tsx`, `src/app/(main)/patients/[id]/edit/page.tsx`
- Modify: `next.config.ts` (body size limit)

**Interfaces (produces):**
- `type PatientFormState = { errors: Partial<Record<"fullName" | "dateOfBirth" | "phone" | "email" | "photo", string>>; values: PatientInput }`
- `registerPatientAction(state: PatientFormState, formData: FormData): Promise<PatientFormState>`
- `updatePatientAction(patientId: number, state: PatientFormState, formData: FormData): Promise<PatientFormState>` (bound with `.bind(null, id)`)
- Both: `requireStaff()`, validate per spec table, on success `revalidatePath("/patients")` + `redirect("/patients")`.

- [ ] Validation rules exactly as the spec's table (name 2–100; DOB real, not future, ≤130 years; phone 7–15 digits with `+ - space`; email optional valid; photo JPEG/PNG/WebP ≤2 MB, empty file = no photo).
- [ ] Edit page: unknown/non-numeric id → `notFound()`. Shows current photo.
- [ ] `npm run lint && npm run build` pass. Commit.

### Task 4: Walkthrough + README

- [ ] Add demo login + "data resets on restart" to `frontend/README.md`.
- [ ] Run `npm run dev`; in the browser verify every spec goal and every Review Focus line.
- [ ] Commit.
