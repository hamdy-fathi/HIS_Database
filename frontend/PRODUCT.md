# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Staff of the hospital's **Renal Department**. There is no single role: any staff member signs in with a staff account and uses the same screens. Their job in Phase 1 is to keep patient records correct — find a patient quickly, register a new one (with a photo so the right person is recognised), correct details, and remove records that should not exist.

## Product Purpose

HIS (Hospital Information System) is a database-backed web application for one hospital department, built as a Database Systems course project. Phase 1 covers staff sign-in and patient records. Success for Phase 1: in a live campus demo, every requirement works without hiccups **and** the app looks like a real hospital product, not a student prototype.

## Positioning

A records tool built around one real department's patients (renal), where the patient photo is part of the record so staff can confirm identity at a glance.

## Operating Context

- Used at work, on desktop browsers, between other tasks; staff scan a list, open one record, save, and move on.
- Phase 1 is presented live on campus, on a projector, to examiners who tick off each requirement.
- Phase 1 workflow: log in → patient list (paginated, photo thumbnails) → register patient (name, date of birth, phone, optional email, optional photo) → edit → delete with confirmation → log out.

## Capabilities and Constraints

- Phase 1 only: login/logout, register with photo upload, paginated patient table with thumbnails, edit, delete with confirmation. Nothing from Phase 2 (appointments, profiles, calendar sync, roles, admin dashboard, public pages) is to be designed or built.
- Stack: Next.js 16 (App Router, Cache Components) + Tailwind CSS 4 + TypeScript. Backend will be FastAPI; today the frontend uses in-memory mock data that resets when the dev server restarts.
- Patient photos: JPEG, PNG or WebP, up to 2 MB. Patient IDs are numbers assigned by the system and never reused.
- Terminology: "patient", "staff", "register patient", "Renal Department".
- Project rules (CLAUDE.md): plainest solution, no extra libraries, one component per file, data only through each module's `api.ts`.

## Brand Commitments

- Name: **HIS**; department: **Renal Department**. The hospital name in `src/config/app.ts` is a placeholder ("City General Hospital"), not a committed brand.
- Logo: the HIS kidney mark (a solid kidney with a doorway cut through it) beside the "HIS" wordmark. The visual system is "Rooms", described in `DESIGN.md`.

## Evidence on Hand

- Project statement: `../Hospital Information System Project.pdf`.
- Patient data is fictional seed data (25 patients, no photos) in `src/modules/patients/mock-data.ts`. Do not present it as real patients, and do not invent statistics, testimonials or institutional claims.

## Product Principles

1. **Correct record first.** Identity (photo, name, ID, date of birth) is always easy to verify before editing or deleting.
2. **Every requirement is obvious.** A watcher can see each Phase 1 capability without explanation.
3. **Calm and trustworthy.** It should read as a dependable hospital tool; color carries meaning (destructive, error, success) rather than decoration.
4. **Show what matters, keep the rest one step away.** Lean list, full detail on the edit screen.

## Accessibility & Inclusion

Readable from a projector across a room and by staff at a desk: strong text contrast, clear focus states, visible labels, errors next to their field.
