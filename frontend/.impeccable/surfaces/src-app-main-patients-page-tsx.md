---
version: 1
slug: "src-app-main-patients-page-tsx"
primary_target: "src/app/(main)/patients/page.tsx"
related_targets: ["src/app/(main)/patients/new/page.tsx","src/app/(main)/patients/[id]/edit/page.tsx","src/app/login/page.tsx","src/app/(main)/layout.tsx"]
---

# Surface brief: HIS staff screens (Phase 1)

**Scope:** patient list (primary), register patient, edit patient, delete dialog, staff login, app shell. **Mode:** Operate.
**Audience / job:** Renal Department staff keeping patient records correct: find, register (with photo), correct, delete. Shown live on a campus projector.
**Constraints:** replacement world (the teal "Clinical clean" world was rejected by the user on 2026-12-08: "too plain with no life", "hate the main color"). User pins: white 60% / blue 30% / red 10%; red is the brand accent and also marks Delete/errors (user chose option A). Behaviour fixes are now in scope (identity delete dialog, saved/deleted feedback, return to same page, DOB readback, photo preview, pagination totals, search). Phase 1 only. No new libraries. Tailwind classes only, globals.css is the only CSS file, theme tokens only. Red Cross / Red Crescent emblems are protected; never use a red cross or crescent as a mark.
**Memorable moment:** the patient's ID set like an ambulance call-sign: wide, bold, readable at a glance on a projector.
**Unresolved:** no real patient photos yet (initials placeholders until the demo uploads some).

## Direction contract

THESIS: Patient identity readable at a glance, the way an ambulance is identified by its livery and call-sign; refuses the grey admin template with one accent and the dark glassy "medtech" look.

OWN-WORLD: Ambulance livery. White body (60%: white surfaces on a faint blue-white ground), saturated livery blue (30%: the side rail is a full blue panel, primary buttons, table header band, links), signal red (10%: beacon dot on the mark, the reflective red stripe beside the checker band, Delete and errors). Signature: the blue/white checker "livery band" with a red stripe, used as a strip on the rail top, login panel, landing hero and the record plate. Type: Archivo (width axis) — normal width for UI text, expanded width bold for call-sign IDs and display. Soft offset shadows on white cards, 12px card radius, 8px controls. Drawn SVG icons, one stroke weight.

STORY: Staff sign in, land on the list, find a patient by name or ID, recognise them by photo and call-sign, register with a live photo preview, edit inside a record that leads with identity, delete only through a dialog that shows who will be deleted, and always get told what just happened and returned to where they were.

FIRST VIEWPORT: Left: full-height livery-blue rail (white "H" mark with red beacon, "Renal Department / City General Hospital", Patients nav with icon, signed-in staff and Log out at the foot); checker band across the rail top. Content on the white ground: "Patients" title with total count, search field, blue "Register patient" primary at top right; white shadowed table card with a blue-tinted header band: photo, name (link) with call-sign ID plate, DOB with age, phone, email, Edit and red Delete; footer "Showing 1–10 of 25" with page numbers. Feedback banner above the table after save/delete, with the affected row highlighted.

FORM: ambulance livery, position 7 of 7 on the ordered grounded list (1 wristband system, 2 wayfinding signage, 3 colour-tabbed file jackets, 4 nursing flowsheet, 5 staff photo ID card, 6 prescription pad, 7 ambulance livery). Roll ran degraded (telemetry off: no challengers, no quality-bar boards). The user declined the decision round ("no just work"), so the assignment was built unattended.
seed:8aa23f74fe9376d4

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
