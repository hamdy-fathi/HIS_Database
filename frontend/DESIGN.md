# HIS design: "Rooms"

HIS is drawn as the Renal Department itself: you come in through its doors, register at the desk,
and find people in the waiting room. Navigation is enamel signs hanging from the ceiling, walls are
painted two-tone like a hospital corridor, and every patient record is a kidney with eight parts.
Function stays plain and familiar (a real table, a labelled form); the place around it is the identity.

## Tokens (`src/app/globals.css`)

Light values in `@theme static`, dark values under `[data-theme="dark"]`. Components use the token
classes (`bg-page`, `text-ink`, `bg-key`…), never hex and never Tailwind's own palette.

| Token | Use | Light | Dark |
| --- | --- | --- | --- |
| `page` | The page | `#ffffff` | `#141b2e` |
| `paper` | Boards and panels on the page | `#ffffff` | `#1c253d` |
| `zebra` | Every other table row, quiet hover | `#eaf3f7` | `#1c253d` |
| `highlight` | The row being pointed at, the row just saved | `#fbe3a9` | `#4a3a1c` |
| `ink` / `muted` | Text / secondary text | `#1f2a44` / `#4f5b73` | `#f3eee4` / `#b7c0d3` |
| `field-line` | Field borders | `#7f8ca3` | `#7483a3` |
| `key` / `on-key` | The main action | door blue `#2c5f8a` / white | mustard `#f0b23c` / navy |
| `danger` | Delete and errors (text) | `#a3271a` | `#ff9f90` |
| `wall` / `dado` / `rail` / `floor` / `desk` | Painted rooms behind headers and scenes | sky, brick, white, sand, mustard | night versions |
| `sign` / `sign-current` / `plate` | Hanging signs, the current page, brick ID plates | navy / mustard / brick | same |
| `kidney` / `kidney-on` / `kidney-off` | The record kidney, recorded part, missing part | brick / mustard / pale | lighter brick / mustard / dark |

The illustration kit has fixed colours that are the same in both modes: `navy`, `brick`, `door`,
`sun` (mustard), `wood`, `leaf`, `pot`, skin 1–4, cloth 1–6, trousers 1–3, hair, `sky-*` for the
time of day. SVG drawings use them as `var(--color-…)`.

## Type

- **Reem Kufi** (`font-display`): titles, signs, IDs, plates. Drawn from building lettering, with Arabic for door signs.
- **Mada** (`font-sans`, the default): everything you read. Body 18px / 1.45, labels 18px semibold, small text 15–16px.
- Page titles 52–56px, section titles 36px, sign text 19px. Numbers use tabular figures.

## The mark

`components/ui/KidneyMark.tsx`: one solid kidney with a doorway cut through it, the department you
walk into. Always one colour (it takes `currentColor`): brick on white, navy on the wall, white on
navy signs, mustard on the dark page. Beside the "HIS" wordmark it is `components/ui/Logo.tsx`.
The favicon is the white mark on a brick square (`app/icon.svg`).

The mark is never drawn with parts or a number: that is what a **record** looks like.

## The record kidney

`modules/patients/components/RecordKidney.tsx`: eight parts round an open centre, one per detail
(full name, national ID, sex, date of birth, phone, address, emergency phone, blood type), from
`modules/patients/record.ts`. Mustard = recorded, pale and dashed = missing. The centre holds the
count ("6/8"). It appears only where a patient's details are: the list's Record column, the record
board on the register/edit screen, and the landing page's chart.

## Components

- **Button** (`ui/Button.tsx`): `primary` (key colour, a keyline inside its edge), `quiet` (outlined), `danger`, `dangerQuiet`. Square-ish 5px corners.
- **Fields** (`Input`, `Select`, `FormField`, `ChoiceGroup`): 2px border, mustard focus ring, red border and a "!" plate with words on error. `ChoiceGroup` is the Female | Male toggle.
- **HangingSign** (`ui/HangingSign.tsx`): enamel signs with rods to the ceiling; current page in mustard; brick for Log out and Staff sign in; a white plaque for the logo. They sway once on hover.
- **NumberPlate**: brick plate for patient IDs. **Toast**: navy sign at the bottom for "saved" and "deleted". **ThemeSwitch**: Day | Night.
- **DataTable**: zebra rows, mustard for the pointed-at and just-saved rows; each row carries `data-row-key`.
- **StatePanel**: empty, not found and error states, each with a small drawing (empty chairs, a closed door, a "!" plate).
- **Patient photo** (`PatientPhoto`): in an arch; initials on a wall colour when there is no photo.

## Illustration kit (`components/illustrations/`)

`Person` (six looks, four skin tones, seated or standing, optional white coat, or a dashed outline),
`Chair`, `Doors` (double doors in a white arch; the leaves fold open), `Plant`, `ArchWindow`, `Desk`,
`DepartmentSign` (mark, English and Arabic), `RoomWalls` (two-tone wall, rail, floor). Everything is
drawn straight on, like an elevation, with plain faces and adult proportions. A patient's figure comes
from `modules/patients/figure.ts` (from their ID and sex), so the same patient always looks the same;
it is a drawing, never a likeness. The photo is the likeness.

## Screens

- **App header** (`components/layout/AppHeader.tsx`): the painted wall with signs (logo, Patients), the
  staff name, Day | Night and Log out. On the patient list a `@scene` parallel route draws the folded
  waiting room into the space between the signs: a chair and ID plate per patient on the page, and the door.
- **Patient list**: title and count, Register patient, the table with the Record column, pagination.
- **Register / edit**: the form beside the reception desk; the record board on the wall fills in as
  fields become valid, and the ID plate shows "On save" or the patient's ID.
- **Sign-in**: the department's doors beside the form; they open while you are being signed in.
- **Landing**: a scroll tour through four rooms (entrance, reception, waiting room, treatment), the
  record chart, the building (frontend, backend, database), the team in their doorways, the night shift.

## Motion

| Moment | Duration | Easing |
| --- | --- | --- |
| Doors open or close | 450 ms (landing: 620 ms on load) | `--ease-swing` cubic-bezier(.65,0,.35,1) |
| Patient walks in (after register) or out (on delete) in the waiting room | 700 ms | cubic-bezier(.4,.1,.5,1), 300 ms sway |
| Kidney part fills | 320 ms, 40 ms apart | `--ease-snap` cubic-bezier(.3,1.6,.5,1) |
| New patient's ID plate drops into place | 620 ms | keyframed swing |
| Content arrives (`animate-rise`), dialog, toast | 220–420 ms | `--ease-out-soft` cubic-bezier(.2,.8,.2,1) |
| Sign sways on hover | 500 ms | ease-out |
| Landing tour | follows the scroll; the sky changes with position | — |

Only transform and opacity move. Nothing waits for an animation: links, buttons and server actions
work while doors are still opening. With `prefers-reduced-motion` every change lands at once and the
landing tour becomes four stacked rooms.
