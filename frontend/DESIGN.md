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
| `chart-visits` / `chart-sessions` / `chart-operations` | The dashboard's series, told apart by colour-blind people too | blue `#2569a3` / amber `#c9831a` / plum `#8a4fa0` | `#4a8fc7` / `#c98f28` / `#a876ba` |
| `chart-done` / `chart-stopped` / `chart-problem` | How things ended, always beside a `StatusTag` | green / grey / red | lighter steps |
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
count ("6/8"), or the patient ID on their board. It appears only where a patient's details are: the list's
Record column, the profile, the record board on the register/edit screen, and the home page's chart.

## Components

- **Button** (`ui/Button.tsx`): `primary` (key colour, a keyline inside its edge), `quiet` (outlined), `danger`, `dangerQuiet`. Square-ish 5px corners.
- **Fields** (`Input`, `Select`, `FormField`, `ChoiceGroup`): 2px border, mustard focus ring, red border and a "!" plate with words on error. `ChoiceGroup` is the Female | Male toggle.
- **HangingSign** (`ui/HangingSign.tsx`): enamel signs with rods to the ceiling; current page in mustard; brick for Log out and Staff sign in; a white plaque for the logo. They sway once on hover.
- **NumberPlate**: brick plate for patient IDs. **Toast**: navy sign at the top right for "saved" and "deleted". **ThemeSwitch**: Day | Night.
- **DataTable**: zebra rows, mustard for the pointed-at and just-saved rows; each row carries `data-row-key`.
- **StatePanel**: empty, not found and error states, each with a small drawing (empty chairs, a closed door, a "!" plate).
- **PersonPhoto**: a patient's or doctor's photo in an arch; initials on a wall colour when there is none.
- **StatusTag**: a small coloured plate with an icon, then the word. Blue clock = planned, green tick = done,
  grey dash = cancelled, red cross = missed, mustard "!" = someone must act. Never colour alone.
- **Board**: a white panel in a wooden frame, for the one record a screen is about. One per screen. `BoardSection` is a ruled
  part of it: the title on the left, the text beside it.
- **ConfirmButton** / **Dialog**: asks before anything that can't be undone; the safe choice has the focus.
- **ViewTabs**: views of one list (Today, Upcoming, Past), with the search box at the end of the row. A search keeps the
  tab, counts what it finds in every tab, and stays in the address. **SearchForm**, **Notice** (a zebra strip with an icon).
- **DetailGrid** / **DetailList**: a record's details. The grid (label above value, two or three across) on a wide board, the
  list (label beside value) in a narrow one.
- **Carousel**: a row that scrolls sideways and snaps, with previous and next buttons, for a list that keeps growing. It never
  moves by itself. When everything fits, it is a centred row without buttons.
- **Charts** (`modules/dashboard/components`, drawn with Recharts): what the charts share is in `chart-style.ts`. Zero baseline,
  pale gridlines, a tooltip on every mark, a legend only when there is more than one series, and the numbers written on
  single-series bars. Every chart has the same numbers as a table for screen readers. An empty chart says so in words.

## Page layout

One column holds the whole app: the `page-column` utility, 1500px at most, centred, with 3.4% padding. The
header's signs, the brick band and every page sit in it, so the logo, the title and the content share a left edge
at any window width. Inside the column, a page takes one of these shapes. A narrow column pinned to the left with
nothing beside it is never one of them.

| The page is | Shape | Used by |
| --- | --- | --- |
| A list or a calendar | The full column | patients, appointments, dialysis, operations, doctors, staff, inquiries |
| The dashboard | Four figures across, then rows of a wide chart (2 parts) and a narrow panel (1 part), edges aligned | dashboard |
| About one thing | A `Board` across the whole column, then the next steps in a strip or two halves | a visit, an operation, a dialysis schedule, create patient login |
| A form | `FormColumns`: two halves of the same height; the last field of the shorter one stretches | booking, dialysis schedule, session, operation, doctor, staff member, answering an inquiry |
| Moving a visit | `PageColumns`: 7 parts for the work, 5 for what helps you do it | rescheduling |
| About a person | `RecordColumns`: their board on the left, the history on the right. Files go under whichever is shorter | profile, my record |
| The reception desk | The form on the left, the desk and its record board on the right | register and edit patient |
| One short message or a sign-in | Centred | not found, not allowed, nothing yet, sign in, register |

- Two columns end at about the same height. A short one beside a tall one leaves everything below it bare, and the page looks
  pushed to one side. If one is always shorter, put its content across the full width instead.
- The side column holds real information for the task: the last session's weights while recording this one, the
  doctor's free times while booking. If there is nothing useful to put there, choose another shape.
- The side column comes after the main one in the HTML, so it follows it for the keyboard and on small screens.
- Every shape becomes one column below 1024px. Paragraphs keep their own reading width.

## Illustration kit (`components/illustrations/`)

`Person` (six looks, four skin tones, seated or standing, optional white coat, or a dashed outline),
`Chair`, `Doors` (double doors in a white arch; the leaves fold open), `Plant`, `ArchWindow`, `Desk`,
`DepartmentSign` (mark, English and Arabic), `RoomWalls` (two-tone wall, rail, floor),
`TreatmentBay` (a patient in the dialysis chair, bed and machine). Everything is
drawn straight on, like an elevation, with plain faces and adult proportions. A person's figure comes
from `lib/person-figure.ts` (from their ID and sex), so the same person always looks the same;
it is a drawing, never a likeness. The photo is the likeness.

## Screens

- **App header** (`components/layout/AppHeader.tsx`): the painted wall with a sign per screen the role can
  open, Day | Night and Log out; the brick band below names who is signed in. Its signs
  line up with the page column. Below 1280px the signs become
  one **Menu** sign that opens the department's directory board. On two lists a `@scene` parallel route draws
  the room into the header: the waiting room (patients) and the treatment room (today's dialysis).
- **Patient list**: title and count, search, Register patient, the table with the Record column, pagination.
- **Patient profile / My record**: the patient's board and files on one side; on the other the history,
  what is coming up first, then month by month, with a filter per kind. My record is the same page without the staff notes.
- **Appointments, dialysis, operations**: a list with filters or tabs, a page per record, a form. What to do next
  (complete, reschedule, plan dialysis, book follow-up) is a button on the record. Booking shows free times beside
  the form; a session shows the patient's last one and their schedule.
- **Book visit** (patients): doctor, day, then one of that doctor's free half hours, all as buttons. Nothing is typed but the
  reason. Consultations only; staff book follow-ups. The result is on My record.
- **Inquiries**: a list by status, and a page per question with the reply beside it. The reply is saved in HIS and opened in the
  person's own email program. The screen says HIS does not send it.
- **Calendar**: the week from Saturday, one column per day; on small screens a list by day. The Google sync
  states are simulated and the page says so.
- **Doctors**: each doctor stands in their own doorway (photo or drawn figure).
- **Dashboard**: today in four figures, the next seven days beside what is waiting for someone, then completed visits by month and
  by doctor beside how sessions and visits ended.
- **Not found / not allowed**: a closed door and the way back.
- **Register / edit**: the form beside the reception desk; the record board on the wall fills in as
  fields become valid, and the ID plate shows "On save" or the patient's ID.
- **Sign-in**: the department's doors beside the form; they open while you are being signed in. The form fits a laptop window
  (1280×620 and up) without scrolling, an error message and the demo sign-ins included.
- **Home page**: a scroll tour through four rooms (entrance, reception, waiting room, treatment), the services
  board, the doctors (a carousel), the record chart, the building (frontend, backend, database), the team in their doorways, the
  night shift, and last the contact details and the form at the reception desk. The `short:` variant (wide windows under 45rem
  tall) tightens the tour's signs; the record section fits a 1366×650 window whole.

## Motion

| Moment | Duration | Easing |
| --- | --- | --- |
| Doors open or close | 450 ms (landing: 620 ms on load) | `--ease-swing` cubic-bezier(.65,0,.35,1) |
| Patient walks in (after register) or out (on delete) in the waiting room | 700 ms | cubic-bezier(.4,.1,.5,1), 300 ms sway |
| Kidney part fills | 320 ms, 40 ms apart | `--ease-snap` cubic-bezier(.3,1.6,.5,1) |
| New patient's ID plate drops into place | 620 ms | keyframed swing |
| Content arrives (`animate-rise`), dialog, toast | 220–420 ms | `--ease-out-soft` cubic-bezier(.2,.8,.2,1) |
| Charts draw themselves (Recharts) | 600 ms | ease |
| Sign sways on hover | 500 ms | ease-out |
| Landing tour | follows the scroll; the sky changes with position | — |

Only transform and opacity move. Nothing waits for an animation: links, buttons and server actions
work while doors are still opening. With `prefers-reduced-motion` every change lands at once and the
landing tour becomes four stacked rooms.
