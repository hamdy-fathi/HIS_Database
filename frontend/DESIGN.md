---
name: HIS - Hospital Information System
description: Renal Department patient records, painted in ambulance livery; white body, livery blue, signal red.
colors:
  livery-blue: "#1f48dc"
  rail-blue: "#1a39b8"
  pressed-blue: "#1b3294"
  header-ink-blue: "#1b2d75"
  night-blue: "#121c47"
  signal-blue: "#3563f2"
  blue-rim: "#bcd0ff"
  blue-tint: "#dbe6ff"
  blue-wash: "#eef4ff"
  ground: "#f4f7fd"
  body-white: "#ffffff"
  stripe-red: "oklch(57.7% 0.245 27.325)"
  alarm-red: "oklch(50.5% 0.213 27.518)"
  alarm-red-deep: "oklch(44.4% 0.177 26.899)"
  red-rim: "oklch(88.5% 0.062 18.334)"
  red-wash: "oklch(97.1% 0.013 17.38)"
  ink: "oklch(12.9% 0.042 264.695)"
  ink-body: "oklch(20.8% 0.042 265.755)"
  ink-label: "oklch(27.9% 0.041 260.031)"
  ink-soft: "oklch(37.2% 0.044 257.287)"
  ink-muted: "oklch(44.6% 0.043 257.281)"
  ink-faint: "oklch(55.4% 0.046 257.417)"
  control-border-hover: "oklch(70.4% 0.04 256.788)"
  control-border: "oklch(86.9% 0.022 252.894)"
  hairline: "oklch(96.8% 0.007 247.896)"
  row-hover: "oklch(98.4% 0.003 247.858)"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(2rem, 8.5vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 125"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.43
    fontFeature: "'tnum'"
rounded:
  md: "6px"
  lg: "8px"
  xl: "12px"
  full: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  xxl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.livery-blue}"
    textColor: "{colors.body-white}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.rail-blue}"
  button-primary-active:
    backgroundColor: "{colors.pressed-blue}"
  button-secondary:
    backgroundColor: "{colors.body-white}"
    textColor: "{colors.pressed-blue}"
    rounded: "{rounded.lg}"
    padding: "0 12px"
    height: "36px"
  button-secondary-hover:
    backgroundColor: "{colors.blue-wash}"
  button-quiet:
    textColor: "{colors.ink-soft}"
    rounded: "{rounded.lg}"
    padding: "0 20px"
    height: "44px"
  button-quiet-hover:
    backgroundColor: "{colors.blue-wash}"
    textColor: "{colors.pressed-blue}"
  button-danger:
    textColor: "{colors.alarm-red}"
    rounded: "{rounded.lg}"
    padding: "0 12px"
    height: "36px"
  button-danger-hover:
    backgroundColor: "{colors.red-wash}"
    textColor: "{colors.alarm-red-deep}"
  button-danger-solid:
    backgroundColor: "{colors.stripe-red}"
    textColor: "{colors.body-white}"
    rounded: "{rounded.lg}"
    padding: "0 20px"
    height: "44px"
  button-danger-solid-hover:
    backgroundColor: "{colors.alarm-red}"
  button-inverse:
    backgroundColor: "{colors.body-white}"
    textColor: "{colors.pressed-blue}"
    rounded: "{rounded.lg}"
    padding: "0 12px"
    height: "36px"
  input:
    backgroundColor: "{colors.body-white}"
    textColor: "{colors.ink-body}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "0 14px"
    height: "44px"
  card:
    backgroundColor: "{colors.body-white}"
    rounded: "{rounded.xl}"
    padding: "24px"
  table-header:
    backgroundColor: "{colors.blue-wash}"
    textColor: "{colors.header-ink-blue}"
    typography: "{typography.label}"
    padding: "12px 16px"
  nav-item:
    textColor: "{colors.blue-tint}"
    rounded: "{rounded.lg}"
    padding: "8px 12px"
  nav-item-active:
    backgroundColor: "{colors.body-white}"
    textColor: "{colors.pressed-blue}"
---

# Design System: HIS - Hospital Information System

## Overview

**Creative North Star: "The Ambulance Livery"**

HIS is dressed like the side of an ambulance. The body is white, the paintwork is a strong livery blue, and a thin red reflective stripe runs over two rows of blue and white checks. That checker band is the one signature of the app: it runs along the top of the blue rail, down the login panel, and under the record plate on the edit page. The landing page leaves it out. Anyone who sees one screen should recognise the next.

The colour split is fixed: white about 60% (page body, cards, forms), livery blue about 30% (the full-height rail, primary buttons, the landing and login panels), red about 10% (the stripe, the logo beacon, Delete and errors). Blue does the everyday work; red never invites a click unless the click destroys something.

Lists are dense and forms are roomy. The patient table uses one-line rows of about 50px, so a projector screen holds 12 to 15 patients; forms keep 16px body text, 44px buttons and inputs and 24px card padding. White cards sit on a faint blue-white ground and lift off it with a soft, blue-tinted shadow. Hierarchy comes from type, not boxes: a patient ID is plain data, never a badge.

**Key Characteristics:**
- White body, livery blue paintwork, red stripe: 60 / 30 / 10.
- The checker livery band with a red stripe is the one signature device.
- One typeface, Archivo, with its width axis: normal width for interface text, expanded bold for hero lettering only.
- Hierarchy comes from type, not boxes: a bold name, regular text, muted secondary text. Data such as an ID is plain text, never a pill or badge.
- Soft blue-tinted shadows lift white cards off the ground; nothing has a hard edge.
- The logo is a hospital "H" sign with a red beacon dot.

## Colors

A crisp emergency-vehicle palette: one saturated livery blue scale, Tailwind's red for the stripe and for harm, and cool slate greys for text.

### Primary
- **Livery Blue** (`primary-600`): primary buttons, the current page number, the success banner. White text on it passes 6.9:1.
- **Rail Blue** (`primary-700`): the full blue rail, the landing hero field and the login panel; also the hover state of primary buttons and link text such as "Back" and "Clear".
- **Pressed Blue** (`primary-800`): primary button active state; text on the white secondary, inverse and active nav item.
- **Header Ink Blue** (`primary-900`): table header text.
- **Night Blue** (`primary-950`): the dialog backdrop (at 55%) and selected text.
- **Signal Blue** (`primary-500`): the global focus ring, and the focused input border.
- **Blue Rim / Tint / Wash** (`primary-200`, `primary-100`, `primary-50`): borders of secondary buttons; photo-initials tiles, input focus halo, text on the rail; the just-saved row highlight and hover fills.

### Secondary
- **Stripe Red** (Tailwind `red-600`): the livery stripe, the logo beacon, the solid "Delete patient" button.
- **Alarm Red** (`red-700`): Delete in the row menu, error text and the invalid-input border family; **Alarm Red Deep** (`red-800`) on hover.
- **Red Wash / Red Rim** (`red-50`, `red-200`): the error summary box, the Delete hover fill, the dialog icon disc and the landing's "Sample record" label.

### Neutral
- **Body White** (#ffffff): cards, forms, dialog, the login form side, the landing body.
- **Ground** (`--color-ground`): the faint blue-white page behind the cards inside the app; the sticky Save bar fades out of it.
- **Ink** (slate-950 / 900): headings and body text. **Ink Label** (slate-800): form labels. **Ink Soft** (slate-700): quiet buttons. **Ink Muted** (slate-600): descriptions, hints, counts. **Ink Faint** (slate-500): secondary lines such as "Born …" and "Optional".
- **Control Border** (slate-300) and **Control Border Hover** (slate-400): input outlines.
- **Hairline** (slate-100): table row dividers, card header and pagination rules. **Row Hover** (slate-50).

### Named Rules
**The 60 / 30 / 10 Rule.** White owns the body, livery blue owns the paintwork, red stays near a tenth. If a screen starts to look red, something that is not a stripe, a beacon, a Delete or an error has been painted red.

**The Red Has Three Jobs Rule.** Red is the livery stripe and beacon, the colour of Delete, and the colour of errors. Nothing else, with one exception already shipped: the "Sample record" label on the landing page. Success is shown in blue (the solid blue status banner), never green.

**The Token-Only Rule.** Components use theme tokens (`primary-*`, `ground`, Tailwind `red-*` and `slate-*`). Never write hex in a component; the brand colours change in `globals.css` only.

## Typography

**Display Font:** Archivo, expanded width (with system-ui, sans-serif)
**Body Font:** Archivo, normal width (with system-ui, sans-serif)

**Character:** One grotesque used two ways. At normal width it is a plain, sturdy interface face; stretched wide and bold it becomes vehicle lettering. The width axis is loaded in `layout.tsx` and switched with `font-stretch-expanded`.

### Hierarchy
- **Display** (800, clamp(2rem, 8.5vw, 6rem), 0.92, expanded, uppercase): the "PATIENT RECORDS" lettering on the landing hero and login panel only (login uses a smaller clamp, 2.5rem to 4.5rem).
- **Headline** (700, 1.875rem, 1.25, tight tracking): the page title in PageHeader, the login heading. Smaller headings step down: 1.5rem plate names and sign-in panel title, 1.25rem dialog title.
- **Title** (600, 1.125rem): card titles. Patient names in tables and nav items are 1rem at 600.
- **Body** (400, 1rem, 1.5): table cells, inputs, descriptions. Landing intro copy is 1.25rem.
- **Label** (600, 0.875rem): form labels, table headers, small buttons, error messages. Hints and counts use the same size at 400.

### Named Rules
**The Type-Not-Boxes Rule.** Build hierarchy with weight, size and colour of text. A patient ID is plain text (muted in the table, a labelled fact on the record plate). No pills, badges or icon tiles; a border or card only groups things that belong together.

**The Two Widths Rule.** Expanded width is for hero lettering only (photo initials use semi-expanded). Every label, button and paragraph stays at normal width.

**The Tabular Rule.** Table bodies use tabular figures so dates, phones and IDs line up down a column.

## Layout

Inside the app, the shell is a blue rail plus a content area capped at 72rem (1152px), padded 16px on phones, 24px from 640px, 32px from 1280px. At 1280px and above the rail is a 256px side column; below that it folds into a one-row blue bar on top, so a 1024px projector keeps the table's actions on screen.

Spacing rhythm: 8, 12, 16, 20, 24 and 32px. Fields in a form stack 20px apart; form sections 32px apart; cards pad 24px; the page header sits 24px above its content.

Responsive behaviour, from the build:
- **640px (sm):** Date of birth column appears; the phone and email fields pair up. Below it the list shows photo, name, ID and the ⋯ menu.
- **768px (md):** Phone column appears.
- **1024px (lg):** Email column appears; form sections put their heading in a 15rem left column; the login page splits into blue panel (46%) and white form.
- **1280px (xl):** the rail becomes a side column.

Tables never scroll sideways at normal widths: columns drop out below each breakpoint instead, and the identity column keeps the date of birth on phones.

The patient form keeps its Save bar in reach: a sticky white bar at the bottom of the screen on a ground-coloured fade.

## Elevation & Depth

A lifted system. White surfaces float just above the blue-white ground with a soft, blue-tinted shadow and a hairline ring (slate-900 at 5%). Shadows are always an offset plus a blur; there is no hard edge anywhere.

### Shadow Vocabulary
- **Card** (`box-shadow: 0 1px 2px rgb(18 28 71 / 0.06), 0 6px 16px -4px rgb(18 28 71 / 0.1)`): every card, the record plate, form section cards, the status banner.
- **Raised** (`box-shadow: 0 2px 4px rgb(18 28 71 / 0.08), 0 18px 40px -12px rgb(18 28 71 / 0.28)`): things that sit over other content: the landing sign-in panel, the delete dialog, the sticky Save bar.
- **Small** (Tailwind `shadow-sm`): solid buttons, the logo tile, the active nav item. Inputs carry `shadow-xs`.

### Named Rules
**The Soft Lift Rule.** Depth is a soft, blue-tinted blur. Never a hard offset shadow, never a black glow.

## Shapes

Three corner sizes, each with a job. Containers are gently rounded at 12px: cards, the record plate, the dialog, banners, the error summary and the Save bar. Controls are 8px: buttons, inputs, nav items, photos and the logo tile. Small parts are 6px: the file-picker button and the row menu's items. Full circles are kept for the beacon dot.

The livery band is always a straight, full-width strip. On a rounded box (the record plate) it runs along the whole bottom edge and the box's own clipping rounds it off.

## Components

### Buttons
Solid, square-shouldered and easy to hit.
- **Shape:** 8px corners. Medium is 44px tall (20px side padding, 16px text); small is 36px (12px padding, 14px text). Semibold, icon and text with an 8px gap.
- **Primary:** livery blue fill, white text; rail blue on hover, pressed blue when held. One per screen area: Register patient, Save, Sign in.
- **Secondary:** white with a blue-rim border and pressed-blue text; wash on hover. Search, pagination steps, dialog Cancel, the help tip's Got it.
- **Quiet:** no fill, soft ink text, blue wash on hover. Form Cancel.
- **Danger solid:** stripe red fill, white text. Only the final "Delete patient", in the dialog and on the edit page.
- **Inverse / inverse quiet:** white fill with blue text, or pale blue text with a translucent white hover, for buttons that sit on a blue panel (landing Sign in, rail Log out).
- **Focus:** every control shares one 2px signal-blue outline, 2px offset. Disabled: 60% opacity, not-allowed cursor; pending buttons say what they are doing ("Deleting…").

### Cards / Containers
- **Corner Style:** 12px.
- **Background:** white on the ground.
- **Shadow Strategy:** the Card shadow plus a 5% ink ring (see Elevation & Depth).
- **Border:** none beyond the ring; an optional header is divided by a hairline.
- **Internal Padding:** 24px, or flush for tables.

### Inputs / Fields
- **Style:** white, 44px tall, 8px corners, slate-300 border, 14px side padding; the border darkens on hover.
- **Focus:** signal-blue border and a 4px blue-tint halo.
- **Error:** red border and red halo, plus the ErrorMessage under the field: a drawn alert icon and semibold red text, tied to the field with `aria-describedby`. A failed save also shows a red-wash summary box at the top of the form that takes focus and links to each field.
- **Labels** sit above every field in 14px semibold; "Optional" follows in faint ink.

### Navigation
- **Rail:** full rail-blue column with the thin livery band across its top, the logo at the head and the signed-in name and Log out at the foot.
- **Items:** 16px semibold, icon plus label, 8px corners. Resting items are pale blue text with a translucent white hover; the current page is a white pill with pressed-blue text and a small shadow.
- **Below 1280px:** the same items in a one-row blue bar.

### Data Table
- Lives flush inside a card. The header is plain: slate-600 14px semibold labels over a hairline. Rows are one line, about 50px, so a screen holds 12 to 15 patients; hairlines divide them, hover is slate-50, and the just-saved row is held in blue wash.
- Columns: photo thumbnail (32px) with the name in bold, the ID as muted text, date of birth with the age muted, phone, email, then a ⋯ menu.
- The whole row opens the patient: the name link stretches over the row, so keyboard, middle-click and screen readers still treat it as one link, and focus outlines the whole row.
- The ⋯ menu (a browser popover, 40px target) holds Edit and Delete; Delete opens the confirmation dialog.
- A "?" beside Register patient explains the list in three lines. It opens by itself on a browser's first visit and stays closed after that.

### Livery Band (signature)
A red stripe over two rows of blue and white checks, drawn with a CSS gradient (`livery-checker`). Three sizes: thin (4px stripe, 12px checks) for the rail and the edit page's record plate; regular; bold (8px stripe, 40px checks) for the login panel. It does not appear on the landing page. Purely decorative and hidden from screen readers.

### Logo (App Identity)
A 40px rounded tile with a bold hospital "H" and a red beacon dot at its top-right corner, next to the department and hospital names. White tile on blue surfaces, blue tile on white.

### Patient Record Plate
The patient's identity at a glance: a 112px photo (or initials on blue tint), the name at 24px bold, then Patient ID / Born / Age / Phone as plain label-and-value facts. On the edit page a thin livery band runs along the bottom; the landing page's labelled sample has no band.

### Delete Dialog
A native `<dialog>`: 12px corners, raised shadow, night-blue backdrop at 55%. It shows "Delete this patient?", and the patient's photo, name, ID and date of birth in a grey box, so staff see exactly who goes. Cancel holds the focus; Delete is the solid red button. It fades and rises 8px in (200ms), with no motion when reduced motion is set.

### Status Banner
After register, save or delete: a solid livery-blue bar with a white check disc, one sentence in white, and a dismiss link.

### Icons
One drawn SVG set in `Icon.tsx`, on a 24px grid, stroke 1.75, round caps and joins. Icons sit beside text and are hidden from screen readers. No emoji.

## Do's and Don'ts

### Do:
- **Do** keep the 60 / 30 / 10 split: white body, livery blue paintwork, red only for the stripe, beacon, Delete and errors.
- **Do** use the LiveryBand component for the signature; it is the only place the checker pattern appears.
- **Do** open a patient by clicking anywhere on their row; keep Edit and Delete in the row's ⋯ menu.
- **Do** build containers as white 12px cards with the Card shadow and a 5% ink ring on the ground; controls at 8px.
- **Do** use `getButtonClasses()` when a link must look like a button, and the inverse variants on blue panels.
- **Do** mark errors with the ErrorMessage icon and text, never colour alone.
- **Do** confirm deletes in the dialog that shows the patient's photo, name, ID and date of birth, with Cancel focused.
- **Do** let table columns drop out below sm, md and lg instead of scrolling sideways.
- **Do** use tabular figures in table bodies.
- **Do** take every icon from `Icon.tsx` at stroke 1.75.

### Don't:
- **Don't** use a red cross or red crescent anywhere, including the logo. Those emblems are protected; the mark is the hospital "H" with a red beacon.
- **Don't** paint normal actions red. Blue carries every action except Delete.
- **Don't** use green for success; the status banner is blue.
- **Don't** put a small label or eyebrow line above headings.
- **Don't** add a coloured side stripe (a left or right border bar) to a rounded card. The livery band always runs the full width of a top or bottom edge.
- **Don't** use hard offset shadows or glows; shadows are soft and blue-tinted.
- **Don't** stretch interface text to expanded width; that is for hero lettering only.
- **Don't** wrap data in pills or badges, or put icon tiles beside headings.
- **Don't** add a second typeface, emoji, or pasted SVGs.
- **Don't** write hex in components; use the tokens in `globals.css`.

## Known Gaps

Open notes from the finish review (disposition: ship). Not rules, just the next things to improve:
- The red stripe on the rail (the thin band, 4px) is thin and easy to miss at a distance.
- `components/ui/Badge.tsx` is unused and still uses grey/green/blue/red pills outside this palette; it is not part of the system.
