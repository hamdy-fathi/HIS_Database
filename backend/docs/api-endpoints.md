# HIS API — Endpoints for the frontend

Every request, response, status code and error message below was copied from the running API.
Interactive version (try requests in the browser): **http://localhost:8000/docs**

---

## 1. Before you start

### Base URL

```
http://localhost:8000
```

Put it in the frontend `.env.local` as `NEXT_PUBLIC_API_URL=http://localhost:8000`.

> Open the frontend as `http://localhost:3000`, **not** `http://127.0.0.1:3000`.
> The API only accepts `localhost:3000`, and the login cookies only work when both use `localhost`.

### How sign-in works (cookies — no token handling in the frontend)

- `POST /auth/login` sets two **HttpOnly cookies**. JavaScript can't read them, and doesn't need to.
  | Cookie | Sent to | Lives |
  | --- | --- | --- |
  | `access_token` | every endpoint | 15 minutes (default) |
  | `refresh_token` | `/auth/*` only | 7 days |
- The browser sends them automatically **if every request uses `credentials: "include"`**:

  ```ts
  fetch(`${API_URL}/patients`, { credentials: "include" });
  ```

- When the access token expires, requests return **401**. Call `POST /auth/refresh` once, then
  repeat the request. If refresh also returns 401 → send the user to the login page.
  (Full helper in [section 8](#8-frontend-recipes).)

### Who can call what

| Role | Patients endpoints | Contact inquiries inbox | Create doctors / staff |
| --- | --- | --- | --- |
| `admin` | ✅ | ✅ | ✅ |
| `doctor` | ✅ | ❌ 403 | ❌ 403 |
| `staff` | ✅ | ✅ | ❌ 403 |

Sending the contact form needs no sign-in.

`role` comes back from `POST /auth/login` and `GET /auth/me` — use it to show or hide screens.

### Data formats

| Type | Format | Example |
| --- | --- | --- |
| Date | `YYYY-MM-DD` string (both ways) | `"1999-05-17"` |
| Date and time (`created_at`) | ISO 8601 string with the time zone | `"2026-12-21T23:44:53.371300+02:00"` |
| National ID (`nid`) | string of exactly 14 digits — send as a **string**, not a number | `"29905170101234"` |
| Money (`salary`) | send a number or string, comes back as a string with 2 decimals | `"25000.00"` |
| Empty optional field | `null` | `"address": null` |

---

## 2. All endpoints

| Method | URL | Who | Success |
| --- | --- | --- | --- |
| `GET` | `/health` | anyone | 200 |
| `POST` | `/auth/login` | anyone | 200 + cookies |
| `GET` | `/auth/me` | signed in | 200 |
| `POST` | `/auth/refresh` | anyone with a refresh cookie | 204 + new cookies |
| `POST` | `/auth/logout` | anyone | 204, cookies cleared |
| `POST` | `/auth/register/request` | anyone | 204 (sends the phone code — **mock**) |
| `POST` | `/auth/register/verify` | anyone | 201 + cookies (new patient, signed in) |
| `POST` | `/auth/claim/request` | anyone | **always** 204 |
| `POST` | `/auth/claim/verify` | anyone | 201 + cookies (patient on file gets a login) |
| `POST` | `/auth/password-reset/request` | anyone | **always** 204 |
| `POST` | `/auth/password-reset/verify` | anyone | 204, signed out everywhere |
| `POST` | `/patients` | admin, doctor, staff | 201 |
| `GET` | `/patients?page=1&page_size=10` | admin, doctor, staff | 200 |
| `GET` | `/patients/{id}` | admin, doctor, staff | 200 |
| `PUT` | `/patients/{id}` | admin, doctor, staff | 200 |
| `DELETE` | `/patients/{id}` | admin, doctor, staff | 204 |
| `PUT` | `/patients/{id}/photo` | admin, doctor, staff | 200 |
| `GET` | `/patients/{id}/photo` | admin, doctor, staff | 200 (image) |
| `POST` | `/patients/{id}/files` | admin, doctor, staff | 201 (upload a scan / report / referral) |
| `GET` | `/patients/{id}/files?page=1&page_size=10` | admin, doctor, staff | 200 |
| `GET` | `/patients/{id}/files/{file_id}` | admin, doctor, staff | 200 (download) |
| `DELETE` | `/patients/{id}/files/{file_id}` | admin, doctor, staff | 204 (§16) |
| `GET` | `/patients/{id}/dialysis-schedules?page=1&page_size=10` | admin, doctor, staff | 200 (the current schedule first) (§16) |
| `GET` | `/patients/{id}/account` | admin, staff | 200 (the patient's login email, or `null`) (§16) |
| `POST` | `/patients/{id}/account` | admin, staff | 201 (the desk gives a patient on file a login) (§16) |
| `GET` | `/static/{file name}` | anyone (no sign-in) | 200 (public home-page files: logo, images) |
| `GET` | `/patients/me` | patient | 200 (own profile) |
| `PUT` | `/patients/me` | patient | 200 (own phone, address, emergency phone) (§11) |
| `GET` | `/patients/me/photo` | patient | 200 (image) |
| `PUT` | `/patients/me/photo` | patient | 200 (upload or replace own photo) (§11) |
| `GET` | `/patients/me/appointments?page=1&page_size=10` | patient | 200 |
| `GET` | `/patients/me/decisions?page=1&page_size=10` | patient | 200 |
| `GET` | `/patients/me/dialysis-schedules?page=1&page_size=10` | patient | 200 (the current schedule first) (§16) |
| `GET` | `/patients/me/dialysis-sessions?page=1&page_size=10` | patient | 200 |
| `GET` | `/patients/me/operations?page=1&page_size=10` | patient | 200 |
| `GET` | `/patients/me/files?page=1&page_size=10` | patient | 200 |
| `GET` | `/patients/me/files/{file_id}` | patient | 200 (download) |
| `GET` | `/doctors?page=1&page_size=10` | anyone (no sign-in) | 200 (public profiles) |
| `GET` | `/doctors/{doctor_id}` | anyone (no sign-in) | 200 (public profile) |
| `GET` | `/doctors/{doctor_id}/photo` | anyone (no sign-in) | 200 (image) |
| `GET` `PUT` | `/doctors/me` | doctor | 200 (own full record / edit phone + bio) |
| `PUT` | `/doctors/me/photo` | doctor | 200 |
| `GET` | `/doctors/me/appointments` | doctor | 200 (all their visits, for the dashboard) |
| `GET` | `/doctors/{doctor_id}/appointments` | admin, staff | 200 (all that doctor's visits) |
| `GET` | `/doctors/{doctor_id}/free-times?date=2026-12-23` | signed in (any role) | 200 |
| `GET` `POST` | `/doctors/me/availability` | doctor | 200 / 201 |
| `PUT` `DELETE` | `/doctors/me/availability/{hours_id}` | doctor | 200 / 204 |
| `GET` | `/doctors/me/calendar` | doctor | 200 |
| `PUT` | `/doctors/me/calendar` | doctor | 200 |
| `DELETE` | `/doctors/me/calendar` | doctor | 204 |
| `GET` | `/appointments?from=2026-12-21&to=2026-12-27` | signed in (any role) | 200 (visits: own, or all for staff / admin) |
| `POST` | `/appointments` | patient, staff, admin | 201 |
| `PATCH` | `/appointments/{id}/reschedule` | patient (own), doctor (own), staff, admin | 200 |
| `POST` | `/appointments/{id}/cancel` | patient (own), doctor (own), staff, admin | 200 |
| `POST` | `/appointments/{id}/complete` | doctor (own visit), admin | 200 (§16) |
| `POST` | `/appointments/{id}/decisions` | doctor (own visit), admin | 201 (§16) |
| `POST` | `/appointments/{id}/follow-ups` | doctor (own visit), admin | 201 (§16) |
| `GET` | `/dialysis-schedules?patient_id=12&is_active=true` | admin, doctor, staff | 200 (§16) |
| `GET` | `/dialysis-schedules/{id}` | admin, doctor, staff | 200 (with its sessions) (§16) |
| `POST` | `/dialysis-schedules` | patient, staff, admin | 201 |
| `POST` | `/dialysis-schedules/{id}/end` | supervising doctor, staff, admin | 200 |
| `GET` | `/dialysis-sessions?date=2026-12-23` or `?from=&to=&patient_id=` | admin, doctor, staff | 200 (§16) |
| `POST` | `/dialysis-sessions` | admin, doctor, staff | 201 (emergency session) |
| `POST` | `/dialysis-sessions/{id}/complete` `/missed` `/cancel` | admin, doctor, staff | 200 |
| `GET` | `/operations?patient_id=12&status=scheduled` | admin, doctor, staff | 200 (§16) |
| `GET` | `/operations/{id}` | admin, doctor, staff | 200 (§16) |
| `POST` | `/operations` | patient, staff, admin | 201 |
| `PATCH` | `/operations/{id}` | team doctor, staff, admin | 200 (rename) (§16) |
| `PATCH` | `/operations/{id}/reschedule` | patient, staff, admin | 200 |
| `POST` | `/operations/{id}/team` | team doctor, admin | 200 |
| `DELETE` | `/operations/{id}/team/{doctor_id}` | team doctor, admin | 200 (§16) |
| `POST` | `/operations/{id}/complete` `/cancel` | team doctor, admin | 200 |
| `POST` | `/contact-inquiries` | anyone (no sign-in) | 201 |
| `GET` | `/contact-inquiries?page=1&page_size=10&status=new` | admin, staff | 200 |
| `GET` | `/contact-inquiries/{id}` | admin, staff | 200 |
| `PATCH` | `/contact-inquiries/{id}` | admin, staff | 200 |

### Admin only (the **admin** group in `/docs`)

Anyone else gets **403**. The URLs stay under `/doctors` and `/staff`; only the group is the admin's own.
The admin may also call every endpoint above that names another role.

| Method | URL | Who | Success |
| --- | --- | --- | --- |
| `GET` | `/dashboard` | admin | 200 (every dashboard figure, counted by the DB) |
| `POST` | `/doctors` | admin | 201 |
| `GET` | `/doctors/{doctor_id}/record` | admin | 200 (full record) |
| `PUT` | `/doctors/{doctor_id}` | admin | 200 |
| `PUT` | `/doctors/{doctor_id}/photo` | admin | 200 |
| `GET` `POST` | `/doctors/{doctor_id}/availability` | admin | 200 / 201 |
| `PUT` `DELETE` | `/doctors/{doctor_id}/availability/{hours_id}` | admin | 200 / 204 |
| `POST` | `/staff` | admin | 201 |
| `GET` | `/staff?page=1&page_size=10` | admin | 200 (admins and staff, admins first) (§16) |
| `GET` `PUT` | `/staff/{staff_id}` | admin | 200 (full record / edit) (§16) |
| `GET` | `/doctors/{doctor_id}/calendar` | admin | 200 |
| `PUT` | `/doctors/{doctor_id}/calendar` | admin | 200 |
| `DELETE` | `/doctors/{doctor_id}/calendar` | admin | 204 |

---

## 3. Errors — the two shapes

### Shape A — app errors (401, 403, 404, 409, 413, 415, 422 `unprocessable`, 500, 503)

```json
{
  "error": {
    "code": "not_found",
    "message": "Patient not found"
  }
}
```

`message` is written for people — you can show it directly. Use `code` in `if` statements.

| Status | `code` | When | Frontend should |
| --- | --- | --- | --- |
| 401 | `not_authenticated` | not signed in, token expired/invalid, wrong login | try refresh once, then go to login (on the login page: show the message) |
| 403 | `forbidden` | signed in, but the role isn't allowed | show "You don't have permission" |
| 404 | `not_found` | the patient, photo or inquiry doesn't exist | show message, go back to the list |
| 409 | `conflict` | national ID or email already used | show the message next to that field |
| 413 | `file_too_large` | photo or patient file over 10 MB | show message next to the photo input |
| 415 | `unsupported_file_type` | photo isn't a real JPG / PNG / WebP | show message next to the photo input |
| 422 | `unprocessable` | the field's format is fine, but it can't be used (e.g. a Google calendar not shared with HIS) | show the message next to that field |
| 500 | `internal_error` | a bug or the database is down | show "Something went wrong, try again" |
| 503 | `service_unavailable` | Google Calendar didn't answer (only when a doctor saves their calendar) | show the message; nothing was saved, so they can try again |

A 422 comes in two shapes: a wrong **format** is Shape B (`detail`, [section 4](#4-validation-errors-422));
a valid value that can't be used is Shape A with `code: "unprocessable"`.

### Shape B — framework errors (422, unknown URL, wrong method)

```json
{ "detail": "Not Found" }            // 404 — the URL itself doesn't exist (check your path)
{ "detail": "Method Not Allowed" }   // 405 — e.g. PATCH instead of PUT
```

And **422 validation errors**, explained next.

---

## 4. Validation errors (422)

Returned when the request body, URL or query string breaks a rule. **All broken fields come back
at once**, as a list:

```json
{
  "detail": [
    {
      "type": "string_pattern_mismatch",
      "loc": ["body", "nid"],
      "msg": "String should match pattern '^[0-9]{14}$'",
      "input": "123",
      "ctx": { "pattern": "^[0-9]{14}$" }
    },
    {
      "type": "missing",
      "loc": ["body", "phone"],
      "msg": "Field required",
      "input": { "full_name": "Mariam Nabil" }
    }
  ]
}
```

How to read one item:

| Key | Meaning |
| --- | --- |
| `loc` | where: `["body", "<field>"]`, `["query", "<param>"]` or `["path", "<param>"]`. **`loc[1]` is the field name.** |
| `type` | the rule that failed (list below) — use this to pick a friendly message |
| `msg` | technical English message — fine for debugging, too technical for users |
| `input` | the value that was sent |
| `ctx` | the rule's limits, e.g. `{"min_length": 2}` |

Turning it into `{ field: message }` for a form:

```ts
const fieldErrors: Record<string, string> = {};
for (const item of body.detail) fieldErrors[item.loc[1]] = item.msg;
```

### Every `type` you can get

| `type` | Meaning | Example `msg` |
| --- | --- | --- |
| `missing` | required field not sent | `Field required` |
| `string_too_short` | text too short (after trimming spaces) | `String should have at least 2 characters` |
| `string_too_long` | text too long | `String should have at most 150 characters` |
| `string_pattern_mismatch` | wrong format (national ID, phone, email) | `String should match pattern '^[0-9]{14}$'` |
| `string_type` | sent a number where text is expected (e.g. `nid` as a number) | `Input should be a valid string` |
| `enum` | value not in the allowed list | `Input should be 'male' or 'female'` |
| `value_error` | a custom rule (birth date) | `Value error, Birth date cannot be in the future` / `Value error, Birth date must be on or after 1900-01-01` |
| `date_from_datetime_parsing` | date not in `YYYY-MM-DD` (e.g. `17/05/1999`) | `Input should be a valid date or datetime, invalid character in year` |
| `extra_forbidden` | sent a field that doesn't exist (e.g. `role`, `id`) | `Extra inputs are not permitted` |
| `greater_than_equal` / `less_than_equal` | number out of range (page, salary) | `Input should be greater than or equal to 1` |
| `int_parsing` | URL id isn't a number (`/patients/abc`) | `Input should be a valid integer, …` |
| `json_invalid` | the body isn't valid JSON | `JSON decode error` |

### Field rules (validate the same way in the form)

**Patient form** — `POST /patients` and `PUT /patients/{id}`

| Field | Required | Rule | Suggested user message |
| --- | --- | --- | --- |
| `full_name` | ✅ | 2–150 characters (spaces at the ends are removed) | "Enter the full name (at least 2 letters)" |
| `nid` | ✅ | exactly 14 digits, as a string | "National ID must be exactly 14 digits" |
| `sex` | ✅ | `"male"` or `"female"` | "Choose male or female" |
| `birth_date` | ✅ | `YYYY-MM-DD`, not in the future, not before 1900-01-01 | "Enter a valid birth date" |
| `phone` | ✅ | 7–15 digits, may start with `+`. Spaces, `-`, `(`, `)` are removed first: `"010 1234-5678"` → `"01012345678"` | "Enter a valid phone number" |
| `address` | — | 1–255 characters, or `null` | "Address is too long" |
| `emergency_phone` | — | same rule as `phone`, or `null` | "Enter a valid phone number" |
| `blood_type` | — | `"A+" "A-" "B+" "B-" "AB+" "AB-" "O+" "O-"`, or `null` | "Choose a blood type" |

Any other field (e.g. `id`, `role`, `photo_url`) → 422 `extra_forbidden`. The photo is **not** part of this form — see `PUT /patients/{id}/photo`.

**Login form** — `POST /auth/login`

| Field | Required | Rule |
| --- | --- | --- |
| `email` | ✅ | 3–254 characters (trimmed, lower-cased by the API) |
| `password` | ✅ | 1–128 characters |

**Employee form** — `POST /doctors`, `POST /staff`: all patient `users` fields (`full_name`, `nid`, `sex`, `birth_date`, `phone`) plus:

| Field | Required | Rule |
| --- | --- | --- |
| `email` | ✅ | looks like `text@text.text`, no spaces |
| `password` | ✅ | 8–128 characters |
| `salary` | ✅ | ≥ 0, max 10 digits, max 2 decimals (EGP / month) |
| `specialty` | doctors only ✅ | 2–100 characters |
| `bio` | doctors only — | 1–2000 characters, or `null` |

**Contact form** — `POST /contact-inquiries`

| Field | Required | Rule | Suggested user message |
| --- | --- | --- | --- |
| `full_name` | ✅ | 2–150 characters (spaces at the ends are removed) | "Enter your full name" |
| `email` | ✅ | looks like `text@text.text`, no spaces (lower-cased by the API) | "Enter a valid email address" |
| `phone` | — | same rule as the patient `phone`, or `null` | "Enter a valid phone number" |
| `message` | ✅ | 10–2000 characters (spaces at the ends don't count) | "Write at least 10 characters" |

Any other field (e.g. `status`, `handled_by_id`) → 422 `extra_forbidden`.

**Inquiry status** — `PATCH /contact-inquiries/{id}`

| Field | Required | Rule |
| --- | --- | --- |
| `status` | ✅ | `"new"`, `"in_progress"` or `"resolved"` |

---

## 5. Auth endpoints

### `POST /auth/login`

```json
{ "email": "admin@renal.test", "password": "your-password" }
```

**200** — sets the `access_token` and `refresh_token` cookies

```json
{
  "id": 1,
  "role": "admin",
  "full_name": "System Admin",
  "email": "admin@renal.test"
}
```

| Fail | Body |
| --- | --- |
| **401** wrong email or password (also: account disabled) | `{"error": {"code": "not_authenticated", "message": "Invalid email or password"}}` |
| **422** missing / invalid fields | see [section 4](#4-validation-errors-422) |

### `GET /auth/me`

Who is signed in. Call it when the app loads to know if the user is still signed in.

**200** — same body as login.

| Fail | `message` |
| --- | --- |
| **401** no cookie | `Not authenticated` |
| **401** token expired → call refresh | `Access token expired` |
| **401** token damaged | `Invalid access token` |
| **401** account deleted or disabled | `Account not found or inactive` |

### `POST /auth/refresh`

No body. Swaps the refresh cookie for new cookies. Each refresh token works **once**.

**204** — no body, new cookies set.

| Fail | `message` |
| --- | --- |
| **401** no refresh cookie | `Not authenticated` |
| **401** expired, used or unknown token | `Invalid or expired refresh token` → go to login |

### `POST /auth/logout`

No body. Ends the session and clears both cookies. Never fails, even if already signed out.

**204** — no body.

---

## 6. Patient endpoints

All need a signed-in admin, doctor or staff member. Without sign-in every one returns:

```json
{ "error": { "code": "not_authenticated", "message": "Not authenticated" } }
```

### The patient object (returned by every patient endpoint)

```json
{
  "id": 13,
  "full_name": "Mariam Nabil",
  "nid": "29905170101234",
  "sex": "female",
  "birth_date": "1999-05-17",
  "phone": "01012345678",
  "address": "12 Nile St, Cairo",
  "emergency_phone": "01111111111",
  "blood_type": "A+",
  "photo_url": "/patients/13/photo?v=7fac8df9099d4782ba7db43f8e42164f.png"
}
```

- `id` is the patient ID shown in the table.
- `photo_url` is `null` when there is no photo. Otherwise put the API address in front:
  `<img src={`${API_URL}${patient.photo_url}`} />`. The `?v=…` part changes when the photo
  changes, so the browser never shows an old one.

### `POST /patients` — register

```json
{
  "full_name": "Mariam Nabil",
  "nid": "29905170101234",
  "sex": "female",
  "birth_date": "1999-05-17",
  "phone": "010 1234-5678",
  "address": "12 Nile St, Cairo",
  "emergency_phone": "01111111111",
  "blood_type": "A+"
}
```

`address`, `emergency_phone`, `blood_type` can be left out or `null`.

**201** — the patient object (`photo_url: null`). Then upload the photo with the new `id`.

| Fail | Body |
| --- | --- |
| **409** national ID already registered | `{"error": {"code": "conflict", "message": "A person with this national ID already exists"}}` |
| **422** invalid fields | see [section 4](#4-validation-errors-422) |

### `GET /patients?page=1&page_size=10` — list (newest first)

| Query | Default | Rule |
| --- | --- | --- |
| `page` | `1` | ≥ 1 |
| `page_size` | `10` | 1–100 |

**200**

```json
{
  "items": [
    {
      "id": 15,
      "full_name": "Omar Youssef",
      "nid": "28702030101234",
      "sex": "male",
      "birth_date": "1987-02-03",
      "phone": "01012345678",
      "address": null,
      "emergency_phone": null,
      "blood_type": null,
      "photo_url": null
    },
    {
      "id": 13,
      "full_name": "Mariam Nabil",
      "...": "same fields as the patient object"
    }
  ],
  "total": 2,
  "page": 1,
  "page_size": 10
}
```

- `total` = patients on **all** pages. Number of pages = `Math.ceil(total / page_size)`.
- A page after the last one returns `"items": []` (still 200).
- After deleting the last patient of a page, load the previous page.

| Fail | Example `detail` item |
| --- | --- |
| **422** `page=0` | `{"type": "greater_than_equal", "loc": ["query", "page"], "msg": "Input should be greater than or equal to 1", ...}` |
| **422** `page_size=500` | `{"type": "less_than_equal", "loc": ["query", "page_size"], "msg": "Input should be less than or equal to 100", ...}` |

### `GET /patients/{id}` — one patient (for the edit screen)

**200** — the patient object.

| Fail | Body |
| --- | --- |
| **404** no patient with this id | `{"error": {"code": "not_found", "message": "Patient not found"}}` |
| **422** id isn't a number | `{"detail": [{"type": "int_parsing", "loc": ["path", "patient_id"], ...}]}` |

### `PUT /patients/{id}` — edit

Send the **whole form again** — same body and rules as `POST /patients`.

> ⚠️ An optional field you leave out is **cleared** (saved as `null`). Always send every field.
> The photo is not touched by this endpoint.

**200** — the updated patient object.

| Fail | Body |
| --- | --- |
| **404** | `{"error": {"code": "not_found", "message": "Patient not found"}}` |
| **409** national ID belongs to another person | `{"error": {"code": "conflict", "message": "A person with this national ID already exists"}}` |
| **422** | see [section 4](#4-validation-errors-422) |

### `DELETE /patients/{id}` — delete

Show the confirmation dialog **before** calling this. Deletes the record and its photo.

**204** — no body. Remove the row from the table (or reload the page).

| Fail | Body |
| --- | --- |
| **404** already deleted / doesn't exist | `{"error": {"code": "not_found", "message": "Patient not found"}}` |

### `PUT /patients/{id}/photo` — upload or replace the photo

Send `multipart/form-data` with the file in a field named **`photo`**.
JPG, PNG or WebP, max **10 MB**. Uploading again replaces the old photo.

```ts
const formData = new FormData();
formData.append("photo", fileInput.files[0]);
fetch(`${API_URL}/patients/${id}/photo`, {
  method: "PUT",
  body: formData,          // don't set Content-Type yourself — the browser adds it
  credentials: "include",
});
```

**200** — the patient object with the new `photo_url`.

| Fail | Body |
| --- | --- |
| **404** | `{"error": {"code": "not_found", "message": "Patient not found"}}` |
| **413** file over 10 MB | `{"error": {"code": "file_too_large", "message": "The image must be 10 MB or smaller"}}` |
| **415** not a real image (e.g. a PDF renamed to `.png`) | `{"error": {"code": "unsupported_file_type", "message": "The image must be a JPG, PNG or WebP file"}}` |
| **422** no field named `photo` | `{"detail": [{"type": "missing", "loc": ["body", "photo"], "msg": "Field required", "input": null}]}` |

### `GET /patients/{id}/photo` — the image itself

Don't `fetch` this — put `photo_url` in an `<img>` tag (see the patient object above).
The browser sends the login cookie with it automatically.

**200** — image bytes (`Content-Type: image/png`, `image/jpeg` or `image/webp`).

| Fail | Body |
| --- | --- |
| **401** not signed in (the `<img>` shows as broken) | `{"error": {"code": "not_authenticated", "message": "Not authenticated"}}` |
| **404** patient has no photo | `{"error": {"code": "not_found", "message": "This patient has no photo"}}` |
| **404** no such patient | `{"error": {"code": "not_found", "message": "Patient not found"}}` |

Tip: when `photo_url` is `null`, show a placeholder avatar instead of an `<img>`.

### `POST /patients/{id}/files` — upload a patient file (T8)

Send `multipart/form-data` with two fields:
- **`file`**: the document. **PDF, JPG, PNG or WebP**, max **10 MB**. The server reads the file's bytes to find its real type, so the name and Content-Type don't matter.
- **`file_kind`**: `scan`, `report`, `referral` or `other`.

Files are medical history: there is **no edit and no delete**.

```ts
const formData = new FormData();
formData.append("file", fileInput.files[0]);
formData.append("file_kind", "report");
fetch(`${API_URL}/patients/${id}/files`, {
  method: "POST",
  body: formData,          // don't set Content-Type yourself — the browser adds it
  credentials: "include",
});
```

**201** — the file object (the same shape as in the lists):
```json
{"id": 12, "file_kind": "report", "original_filename": "lab report.pdf", "mime_type": "application/pdf", "uploaded_at": "2026-12-22T09:10:00Z"}
```
`original_filename` keeps only the name (a folder part such as `C:\scans\` is dropped). `mime_type` is the type the server found.

| Fail | Body |
| --- | --- |
| **401** / **403** | not signed in / signed in as a patient |
| **404** | `{"error": {"code": "not_found", "message": "Patient not found"}}` |
| **413** file over 10 MB | `{"error": {"code": "file_too_large", "message": "The file must be 10 MB or smaller"}}` |
| **415** not a PDF / image (e.g. a program renamed to `.pdf`) | `{"error": {"code": "unsupported_file_type", "message": "The file must be a PDF, JPG, PNG or WebP file"}}` |
| **422** missing `file`, or `file_kind` not one of the four | framework error (shape B) |

**List:** `GET /patients/{id}/files?page=1&page_size=10` (newest first). **Download:** `GET /patients/{id}/files/{file_id}` (the browser saves it under `original_filename`; 404 `File not found` if it is another patient's file).

### `GET /static/{file name}` — public files (T8)

The backend serves the files in its `static/` folder to **anyone, without sign-in**: logo, home-page images.
Example: `<img src="${API_URL}/static/logo.png">`. **Never** put patient data there.

---

## 7. Contact form endpoints

The contact form on the public home page, and the inbox where the front desk answers it.

- **Sending** the form needs no sign-in: visitors have no account.
- **Reading and handling** the messages: admin and staff only. A doctor gets **403**.

### The inquiry object (returned by every contact endpoint)

```json
{
  "id": 1,
  "full_name": "Omar Hassan",
  "email": "omar.hassan@example.com",
  "phone": "01012345678",
  "message": "I would like to book a dialysis consultation for my father.",
  "status": "in_progress",
  "handled_by_id": 2,
  "handled_by_name": "Test Staff",
  "created_at": "2026-12-21T23:44:53.371300+02:00"
}
```

- `status` moves `"new"` → `"in_progress"` → `"resolved"`.
- `handled_by_id` / `handled_by_name`: the employee who last changed the status. Both are `null`
  while the inquiry is `new`.
- `created_at`: date and time with the time zone. Show it with `new Date(created_at).toLocaleString()`.

### `POST /contact-inquiries` — send the contact form

No sign-in needed.

```json
{
  "full_name": "Omar Hassan",
  "email": "Omar.Hassan@Example.com",
  "phone": "010 1234-5678",
  "message": "I would like to book a dialysis consultation for my father."
}
```

`phone` is optional: leave it out or send `null`.

**201** — the saved inquiry. Show a "Thank you, we'll get back to you" message and clear the form.

```json
{
  "id": 1,
  "full_name": "Omar Hassan",
  "email": "omar.hassan@example.com",
  "phone": "01012345678",
  "message": "I would like to book a dialysis consultation for my father.",
  "status": "new",
  "handled_by_id": null,
  "handled_by_name": null,
  "created_at": "2026-12-21T23:44:53.371300+02:00"
}
```

| Fail | Example `detail` item |
| --- | --- |
| **422** `full_name` is `"A"` | `{"type": "string_too_short", "loc": ["body", "full_name"], "msg": "String should have at least 2 characters", ...}` |
| **422** `email` is `"not-an-email"` | `{"type": "string_pattern_mismatch", "loc": ["body", "email"], "msg": "String should match pattern '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$'", ...}` |
| **422** `phone` is `"12"` | `{"type": "string_pattern_mismatch", "loc": ["body", "phone"], "msg": "String should match pattern '^\\+?[0-9]{7,15}$'", ...}` |
| **422** `message` is `"short"` | `{"type": "string_too_short", "loc": ["body", "message"], "msg": "String should have at least 10 characters", ...}` |
| **422** the visitor sent `status` | `{"type": "extra_forbidden", "loc": ["body", "status"], "msg": "Extra inputs are not permitted", ...}` |

Every broken field comes back at once. Rules: [section 4](#4-validation-errors-422).

### `GET /contact-inquiries?page=1&page_size=10&status=new` — the inbox (newest first)

| Query | Default | Rule |
| --- | --- | --- |
| `page` | `1` | ≥ 1 |
| `page_size` | `10` | 1–100 |
| `status` | every status | `new`, `in_progress` or `resolved`. Leave it out to get all of them |

**200**

```json
{
  "items": [
    {
      "id": 3,
      "full_name": "Third Person",
      "email": "third@example.com",
      "phone": null,
      "message": "Third message for the list test.",
      "status": "new",
      "handled_by_id": null,
      "handled_by_name": null,
      "created_at": "2026-12-21T23:44:53.390705+02:00"
    },
    {
      "id": 2,
      "full_name": "Sara Ali",
      "...": "same fields as the inquiry object"
    }
  ],
  "total": 3,
  "page": 1,
  "page_size": 10
}
```

`total` counts the inquiries on **all** pages that match the `status` filter.

| Fail | Body |
| --- | --- |
| **401** not signed in | `{"error": {"code": "not_authenticated", "message": "Not authenticated"}}` |
| **403** signed in as a doctor | `{"error": {"code": "forbidden", "message": "You do not have permission to perform this action"}}` |
| **422** `status=closed` | `{"type": "enum", "loc": ["query", "status"], "msg": "Input should be 'new', 'in_progress' or 'resolved'", ...}` |
| **422** `page=0` / `page_size=500` | same as the patient list |

### `GET /contact-inquiries/{id}` — one inquiry

**200** — the inquiry object.

| Fail | Body |
| --- | --- |
| **401** / **403** | same as the list |
| **404** | `{"error": {"code": "not_found", "message": "Inquiry not found"}}` |

### `PATCH /contact-inquiries/{id}` — change the status

```json
{ "status": "in_progress" }
```

- The signed-in employee becomes `handled_by`. The API takes it from the login cookie, so don't send it.
- Setting `"new"` again clears `handled_by`.
- The visitor's message can't be edited: any field other than `status` → 422 `extra_forbidden`.

**200** — the updated inquiry:

```json
{
  "id": 1,
  "full_name": "Omar Hassan",
  "email": "omar.hassan@example.com",
  "phone": "01012345678",
  "message": "I would like to book a dialysis consultation for my father.",
  "status": "in_progress",
  "handled_by_id": 2,
  "handled_by_name": "Test Staff",
  "created_at": "2026-12-21T23:44:53.371300+02:00"
}
```

| Fail | Body |
| --- | --- |
| **401** / **403** | same as the list |
| **404** | `{"error": {"code": "not_found", "message": "Inquiry not found"}}` |
| **422** `"status": "done"` | `{"type": "enum", "loc": ["body", "status"], "msg": "Input should be 'new', 'in_progress' or 'resolved'", ...}` |

---

## 8. Frontend recipes

### A fetch helper with automatic refresh

```ts
const API_URL = process.env.NEXT_PUBLIC_API_URL;
// A 401 from these means "wrong password" or "really signed out" — refreshing won't help.
const NO_REFRESH_PATHS = ["/auth/login", "/auth/refresh", "/auth/logout"];

export async function apiFetch(path: string, options: RequestInit = {}) {
  const send = () => fetch(`${API_URL}${path}`, { ...options, credentials: "include" });

  let response = await send();
  if (response.status === 401 && !NO_REFRESH_PATHS.includes(path)) {
    const refreshed = await fetch(`${API_URL}/auth/refresh`, { method: "POST", credentials: "include" });
    if (refreshed.ok) response = await send(); // try once more with the new cookie
  }
  return response; // still 401 → the caller sends the user to /login
}
```

### Registration screen (form + photo)

1. `POST /patients` with the form → **201**, read `id` from the response.
2. If a photo was chosen: `PUT /patients/{id}/photo` with the file.
3. Go to the patients table.

If step 2 fails (413 / 415), the patient is already saved — show the error and let the user
pick another photo (retry step 2 only). Don't send step 1 again, or you'll get 409.

### Showing errors on a form

```ts
type ValidationItem = { loc: (string | number)[]; msg: string; type: string };

const body = await response.json();
if (response.status === 422) {
  // { full_name: "String should have at least 2 characters", nid: "..." }
  const fieldErrors = Object.fromEntries(
    body.detail.map((item: ValidationItem) => [item.loc[1], item.msg]),
  );
} else if (!response.ok) {
  const message = body.error?.message ?? "Something went wrong";
}
```

(For 204 responses there is no body — don't call `response.json()`.)

---

## 9. Admin: creating staff accounts

Staff sign in with accounts made by an admin. Only `admin` can call these (others get **403**).

### `POST /doctors`

```json
{
  "full_name": "Dina Adel",
  "nid": "28503020101234",
  "sex": "female",
  "birth_date": "1985-03-02",
  "phone": "01001234567",
  "email": "dina.adel@renal.test",
  "password": "password123",
  "salary": 25000,
  "specialty": "Nephrology",
  "bio": "Consultant nephrologist"
}
```

**201**

```json
{
  "id": 9,
  "full_name": "Dina Adel",
  "nid": "28503020101234",
  "sex": "female",
  "birth_date": "1985-03-02",
  "phone": "01001234567",
  "role": "doctor",
  "email": "dina.adel@renal.test",
  "salary": "25000.00",
  "specialty": "Nephrology",
  "bio": "Consultant nephrologist",
  "photo_url": null
}
```

### `POST /staff`

Same body without `specialty` and `bio`. **201** — same response without `specialty` and `bio`, `"role": "staff"`.

| Fail (both) | Body |
| --- | --- |
| **403** not an admin | `{"error": {"code": "forbidden", "message": "You do not have permission to perform this action"}}` |
| **409** email taken | `{"error": {"code": "conflict", "message": "This email is already used by another account"}}` |
| **409** national ID taken | `{"error": {"code": "conflict", "message": "A person with this national ID already exists"}}` |
| **422** | see [section 4](#4-validation-errors-422) |

---

## 10. `GET /health`

Checks the API and the database are running. No sign-in needed.

**200**

```json
{ "status": "ok", "database": "ok" }
```

**500** (database down) — `{"error": {"code": "internal_error", "message": "An unexpected error occurred."}}`

---

## 11. Patient accounts (sign-up, claim) and the patient's own area

Full details and diagrams: `docs/patient-accounts-implementation.md` (project docs folder).

**Phone code (MOCK):** no SMS is sent. The code is `000000` (from the backend `.env`). Always exactly 6 digits.

### `POST /auth/register/request` then `POST /auth/register/verify` — a new patient signs up

Step 1 body: `{ "phone": "010 9876-5432" }` → **204**.
Step 2 body: the same fields as `POST /patients` **plus** `email`, `password` (8–128 chars), `code`:

```json
{
  "full_name": "New Patient", "nid": "29001011234567", "sex": "male",
  "birth_date": "1985-03-10", "phone": "01098765432",
  "email": "me@example.com", "password": "a-long-password", "code": "000000"
}
```

**201** — signed in (cookies set), same body as `/auth/login` with `"role": "patient"`.

| Fail | `message` |
| --- | --- |
| **401** | `Invalid verification code` |
| **409** national ID on file | `This national ID is already registered at the hospital. If you are a patient, claim your login with your national ID; else ask the reception desk.` → show the claim page |
| **409** email used | `This email is already used by another account` |
| **422** | bad field (e.g. code not 6 digits) |

### `POST /auth/claim/request` then `POST /auth/claim/verify` — a patient already on file gets a login

Step 1 body: `{ "nid": "29001011234567" }` → **always 204**, also for an unknown ID (on purpose). Show: "If this ID is on file, a code was sent to its phone."
Step 2 body: `{ "nid": "...", "code": "000000", "email": "...", "password": "..." }` → **201** signed in.

| Fail | `message` |
| --- | --- |
| **401** unknown ID, already has a login, or wrong code (one message on purpose) | `Invalid national ID or code` |
| **409** email used | `This email is already used by another account` |

### The patient's own area (role `patient` only)

Admin, doctor and staff get **403** here; a patient gets **403** on the employees' `/patients/{id}` URLs.
Every list: `?page=1&page_size=10` (`page` 1–1,000,000, `page_size` 1–100), newest first, body `{ "items": [...], "total": 3, "page": 1, "page_size": 10 }`.

| URL | One item |
| --- | --- |
| `/patients/me` | the patient object (section 6); `photo_url` is `/patients/me/photo?v=…` |
| `/patients/me/appointments` | `id, type, status, doctor_id, doctor_name, patient_id, patient_name, patient_photo_url, scheduled_at, ends_at, follow_up_of_id, outcome, notes, price_paid (EGP), booked_at` |
| `/patients/me/decisions` | `id, appointment_id, doctor_id, doctor_name, decision_type, sessions_per_week, duration_minutes, end_date, operation_name, notes, created_at` |
| `/patients/me/dialysis-schedules` | the schedule object (§16); **the active one first**, then the newest |
| `/patients/me/dialysis-sessions` | `id, schedule_id, session_date, status, doctor_id, doctor_name, machine_id, started_at, ended_at, pre_weight_kg, post_weight_kg (kg), pre_bp_systolic, pre_bp_diastolic, post_bp_systolic, post_bp_diastolic (mmHg), fluid_removed_ml (mL), notes` |
| `/patients/me/operations` | `id, decision_id, operation_name, scheduled_at, status, outcome, notes, team: [{doctor_id, doctor_name, team_role}]` |
| `/patients/me/files` | `id, file_kind, original_filename, mime_type, uploaded_at` — download with `/patients/me/files/{id}` |

`/patients/me/files/{id}` → **404** `File not found` if the file doesn't exist **or** belongs to someone else.

### The patient edits their own details

A patient changes **how to reach them** and their photo. Name, national ID, sex, birth date and blood type
are hospital records: reception edits them (`PUT /patients/{id}`).

`PUT /patients/me` — send all three again; an optional one left out (or `null`) is cleared:

```json
{ "phone": "01012345678", "address": "12 Nile St, Giza", "emergency_phone": "01277776666" }
```

**200** with the patient object. `phone` is required; any other field (`full_name`, `nid`, `blood_type`…)
→ **422** `extra_forbidden`. No 409 is possible (nothing here is unique).

`PUT /patients/me/photo` — multipart, field name `photo` (JPG, PNG or WebP, the same limits as section 6).
**200** with the patient object; `photo_url` is `/patients/me/photo?v=…`. Another file type → **415**.

### `POST /auth/password-reset/request` then `POST /auth/password-reset/verify` — forgot the password (any role)

Step 1 body: `{ "nid": "29001011234567" }` → **always 204**, also for an unknown ID (on purpose). Show: "If this ID has an account, a code was sent to its phone."
Step 2 body: `{ "nid": "...", "code": "000000", "new_password": "my-new-password" }` (8–128 chars) → **204**: the password is changed, **every device is signed out** and the cookies are cleared. Then send the user to the login page.

| Fail | `message` |
| --- | --- |
| **401** unknown ID, no login, deactivated, or wrong code (one message on purpose) | `Invalid national ID or code` |
| **422** | bad field (e.g. password shorter than 8) |


---

## 12. Doctor's Google Calendar (one-way sync)

Once a doctor saves a Google calendar, HIS copies their visits into it. **Nothing changes in the appointment endpoints**:

| In HIS | In the doctor's Google Calendar |
| --- | --- |
| Book a consultation or a follow-up | event added: "Consultation: Mariam Nabil", 30 minutes, Cairo time |
| Reschedule | the same event moves |
| Cancel | the event is deleted |

If Google is down, booking, rescheduling and cancelling still succeed with the usual response; only the event is missing.
Setup and the demo steps: [google-calendar-setup.md](google-calendar-setup.md). Without the server's Google key the sync is off:
these two endpoints still work, and `sync_enabled` is `false`.

### `GET /doctors/me/calendar` — role `doctor`

**200**

```json
{
  "calendar_id": null,
  "sync_enabled": true,
  "share_with": "his-calendar@his-renal.iam.gserviceaccount.com"
}
```

| Field | Meaning |
| --- | --- |
| `calendar_id` | the saved calendar; `null` until the doctor saves one |
| `sync_enabled` | `false` when the server has no Google key: nothing is sent to Google |
| `share_with` | HIS's robot email; the doctor shares their calendar with it. `null` when the sync is off |

Suggested text on the screen: "In Google Calendar, share your calendar with **{share_with}** and choose
*Make changes to events*. Then paste its Calendar ID (Settings → Integrate calendar) here."

### `PUT /doctors/me/calendar` — role `doctor`

```json
{ "calendar_id": "abc123@group.calendar.google.com" }
```

Spaces at the ends are removed. When the sync is on, HIS first asks Google whether it may add events to this calendar.
After saving, the doctor's upcoming booked visits are copied into it too (saving the same calendar again never doubles them).
**To change it**, send `PUT` again with the new ID: the upcoming visits move out of the old calendar into the new one.

**200** — the same body as `GET`, with the new `calendar_id`.

| Fail | Body |
| --- | --- |
| **422** not shaped like a calendar ID (e.g. `"primary"`, no `@`) | Shape B, `"loc": ["body", "calendar_id"]`, `"type": "value_error"`, `"msg": "Value error, Paste the Calendar ID from Google Calendar's settings, e.g. name@gmail.com or …@group.calendar.google.com"` |
| **422** over 255 characters | Shape B, `"type": "string_too_long"` |
| **422** the calendar doesn't exist, isn't shared with HIS, or is shared only to see events | `{"error": {"code": "unprocessable", "message": "HIS can't add events to this calendar. In Google Calendar, share it with his-calendar@his-renal.iam.gserviceaccount.com and choose \"Make changes to events\", then try again."}}` |
| **503** Google didn't answer | `{"error": {"code": "service_unavailable", "message": "Google Calendar didn't answer. Try again in a minute."}}` — nothing was saved |
| **403** admin, staff or patient | `{"error": {"code": "forbidden", ...}}` |

### `GET /doctors/{doctor_id}/calendar` and `PUT /doctors/{doctor_id}/calendar` — role `admin`

The same as the two endpoints above, for any doctor: the admin connects a doctor's calendar.
Same body, same responses, same errors, plus **404** `Doctor not found` when `doctor_id` isn't a doctor.
Admin, staff, doctor and patient each get **403** on the routes that aren't theirs.

### `DELETE /doctors/me/calendar` (doctor) and `DELETE /doctors/{doctor_id}/calendar` (admin)

No body. **204**: the doctor's upcoming visits are taken out of the calendar, then the calendar ID is cleared
(`GET` shows `"calendar_id": null`). New visits are no longer copied to Google. Nothing saved? Still **204**.
**404** `Doctor not found` for an unknown `doctor_id`; **403** for the wrong role.

---

## 13. Doctors' working hours and free times

A doctor's weekly hours decide which times can be booked. No hours → no free times → nothing to book.
The doctor manages their own hours at `/doctors/me/availability`; the **admin** manages any doctor's at
`/doctors/{doctor_id}/availability`. Same bodies, same answers, same rules.

### `POST /doctors/{doctor_id}/availability` (admin) or `POST /doctors/me/availability` (doctor)

```json
{ "day_of_week": "wednesday", "start_time": "09:00", "end_time": "13:00" }
```

Hospital (Cairo) time, without a time zone, on a 30-minute mark (`09:00`, `09:30`). `end_time` after `start_time`.

**201**

```json
{ "id": 1, "day_of_week": "wednesday", "start_time": "09:00:00", "end_time": "13:00:00" }
```

`GET` on the same URL lists them (Monday first). `PUT .../{hours_id}` replaces one (same body), `DELETE .../{hours_id}` removes it (**204**).

| Fail | `message` |
| --- | --- |
| **404** unknown doctor (admin URL) | `Doctor not found` |
| **404** that `hours_id` isn't this doctor's | `Available hours not found` |
| **409** overlaps the doctor's other hours that day | `These hours overlap your other hours on the same day` |
| **409** edit / delete would leave booked visits outside the hours | `Some future visits or dialysis sessions are booked inside these hours. Cancel or move them first.` |
| **422** | bad day, time not on a 30-minute mark, a time zone given, end before start, or an extra field like `doctor_id` |

### `GET /doctors/{doctor_id}/free-times?date=2026-12-23` — any signed-in user (patients too)

The free 30-minute times that day, taken ones left out. Book one by sending its `starts_at` as `scheduled_at`
to `POST /appointments`.

```json
[
  { "starts_at": "2026-12-23T09:00:00+02:00", "ends_at": "2026-12-23T09:30:00+02:00" },
  { "starts_at": "2026-12-23T09:30:00+02:00", "ends_at": "2026-12-23T10:00:00+02:00" }
]
```

---

## 14. Doctor profile

Three views of a doctor:

| View | Who | Fields |
| --- | --- | --- |
| Public profile | anyone, even a visitor (the home page lists the doctors) | `id, full_name, specialty, bio, photo_url` |
| Full record | the doctor about themselves (`/doctors/me`), the admin about anyone (`/doctors/{id}/record`) | `id, full_name, nid, sex, birth_date, phone, role, email, salary, specialty, bio, photo_url` |
| Photo | anyone | the image at `photo_url` |

`photo_url` is `null` when there is no photo. Otherwise it looks like `/doctors/9/photo?v=3f2a….png`: put the API
address in front and use it in `<img src>`. The `?v=` part changes with every new photo, so the browser never shows an
old cached one.

### `GET /doctors/{doctor_id}` — public profile, no sign-in

**200**

```json
{ "id": 9, "full_name": "Dina Adel", "specialty": "Nephrology", "bio": "Consultant nephrologist", "photo_url": null }
```

**404** `Doctor not found` (also for the id of someone who isn't a doctor). `GET /doctors` returns a page of these.

### `GET /doctors/me` — role `doctor`: their own full record

**200** — the full record (same as the `POST /doctors` answer in section 9).

### `PUT /doctors/me` — role `doctor`: edit their own phone and bio

```json
{ "phone": "01001234567", "bio": "Consultant nephrologist, transplant follow-up" }
```

`bio` may be `null` or left out (it is then cleared). **200** — the full record.
Name, national ID, specialty, salary and email are hospital records: only the admin edits them. Sending one → **422**.

### `PUT /doctors/{doctor_id}` — role `admin`: edit everything

The same body as `POST /doctors` **without** `password`, with the same rules. Load the form from
`GET /doctors/{doctor_id}/record` (admin) first.

```json
{
  "full_name": "Dina Adel", "nid": "28503020101234", "sex": "female", "birth_date": "1985-03-02",
  "phone": "01001234567", "email": "dina.adel@renal.test", "salary": 26000,
  "specialty": "Nephrology", "bio": "Consultant nephrologist"
}
```

| Result | When |
| --- | --- |
| **200** | the full record. A new email is the doctor's new sign-in email. |
| **404** `Doctor not found` | unknown doctor |
| **409** `A person with this national ID already exists` / `This email is already used by another account` | taken by someone else |
| **422** | a field breaks a rule, or `password` was sent (not changed here) |

### `PUT /doctors/me/photo` (doctor) and `PUT /doctors/{doctor_id}/photo` (admin)

Exactly like the patient photo (section 6): `multipart/form-data`, field name `photo`, JPG / PNG / WebP, up to 10 MB.
**200** — the full record with the new `photo_url`. **413** too big, **415** not an image. The old photo is deleted.

### `GET /doctors/{doctor_id}/photo` — anyone

**200** — the image. **404** `This doctor has no photo`.

---

## 15. Visits for a calendar or dashboard

All three lists answer the same thing: an array of visits sorted by time (not paged).

| Who | Call | Gets |
| --- | --- | --- |
| doctor | `GET /doctors/me/appointments` | all their own visits |
| admin, staff | `GET /doctors/{doctor_id}/appointments` | all that doctor's visits (**404** `Doctor not found`) |
| anyone signed in | `GET /appointments` | see the table below |

Optional filters, the same on all three (left out = no limit):

| Filter | Example | Note |
| --- | --- | --- |
| `from`, `to` | `?from=2026-12-21&to=2026-12-27` | the day the visit starts, hospital dates, both days included. Use the days the calendar shows. |
| `status` | `&status=booked&status=completed` | repeat it for several. Left out = every status, cancelled too |

### `GET /appointments` — any signed-in user

**What you get depends on who you are:**

| Role | Sees |
| --- | --- |
| patient | only their own visits |
| doctor | only the visits with them |
| staff, admin | every visit |

Two more optional filters here, besides `from`, `to` and `status`:

| Filter | Example | Note |
| --- | --- | --- |
| `doctor_id` | `?doctor_id=9` | one doctor's visits (staff / admin) |
| `patient_id` | `?patient_id=12` | one patient's visits (a doctor: only among their own visits) |

A patient or a doctor can't widen what they see: a `patient_id` from a patient, or a `doctor_id` from a doctor,
is replaced by their own.

**200** (the same for all three lists)

```json
[
  {
    "id": 31,
    "type": "consultation",
    "status": "booked",
    "doctor_id": 9,
    "doctor_name": "Dina Adel",
    "patient_id": 12,
    "patient_name": "Mariam Nabil",
    "patient_photo_url": "/patients/12/photo?v=3f9c2a",
    "scheduled_at": "2026-12-23T09:00:00+02:00",
    "ends_at": "2026-12-23T09:30:00+02:00",
    "follow_up_of_id": null,
    "outcome": null,
    "notes": null,
    "price_paid": null,
    "booked_at": "2026-12-22T14:05:12+02:00"
  }
]
```

`type`: `consultation` or `follow_up`. `status`: `booked`, `completed` or `cancelled`.
`patient_id` and `patient_name` are `null` if the patient's record was deleted (the visit stays).
`patient_photo_url` is the patient's photo for staff (`GET /patients/{id}/photo`; put the API address in
front), or `null` when they have none.

| Fail | When |
| --- | --- |
| **401** | not signed in |
| **403** | the wrong role for that list (e.g. a doctor on `/doctors/{another_id}/appointments`) |
| **422** `'to' must be the same day as 'from' or later` | `to` before `from` |
| **422** (Shape B) | `from` or `to` not a date, unknown `status` |

### Changing a visit from the dashboard

| Action | Request | Who |
| --- | --- | --- |
| Reschedule | `PATCH /appointments/{id}/reschedule` with `{ "scheduled_at": "2026-12-23T10:30:00+02:00" }` | the patient (own visit), **the doctor (any visit with them)**, staff, admin |
| Cancel | `POST /appointments/{id}/cancel` (no body) | the same |

`scheduled_at` must be one of the doctor's free times (`GET /doctors/{doctor_id}/free-times?date=…`). The visit keeps
its doctor. Both answer **200** with the visit (same shape as above), and the doctor's Google Calendar follows.

| Fail | `message` |
| --- | --- |
| **403** | `You can't change this visit` (a doctor, on another doctor's visit) |
| **404** | `Appointment not found` (also a patient on another patient's visit) |
| **409** | `This time is not free. Choose one of the doctor's free times.` |
| **409** | `Only a booked visit can be changed` / `This visit has already started` |

---

## 16. Admin access, staff, dialysis schedules, operations, file delete, patient logins

### The admin may do a doctor's work too

`complete`, `decisions` and `follow-ups` on a visit, and `team`, `complete`, `cancel` on an operation, accept
**the admin** as well as the doctor. A doctor may do them only on **their own** visit, or an operation whose team
they are in (else **403**). Staff get **403**: these are a doctor's decisions. A booked visit can be completed
**at any time**, also before its start (a patient seen early). A follow-up keeps the visit's doctor;
`booked_by` is whoever booked it.

The dialysis endpoints that said "doctor, staff" now say "admin, doctor, staff". The admin is the only one who must
send `doctor_id` when booking an emergency session (as staff must). Without it: **422**.

### Staff list and edit (admin)

`GET /staff?page=1&page_size=10` returns a page of **admins and staff**, admins first, then by name. Doctors have
their own list (`GET /doctors`).

```json
{ "items": [{ "id": 1, "role": "admin", "full_name": "Hospital Admin", "email": "admin@his.test", "phone": "01000000000" },
            { "id": 7, "role": "staff", "full_name": "Sara Front", "email": "sara@his.test", "phone": "01001234569" }],
  "total": 2, "page": 1, "page_size": 10 }
```

`GET /staff/{staff_id}` returns the full record, the same shape as `POST /staff` (with `salary`). `PUT
/staff/{staff_id}` takes every field of `POST /staff` **except the password**: `full_name, nid, sex, birth_date,
phone, email, salary`. It answers 200 with the record.

| Fail | When |
| --- | --- |
| **404** `Staff member not found` | unknown id, **an admin's id** (admins have no staff record), a doctor's id |
| **409** | the national ID or email belongs to someone else |
| **422** | a field is wrong, or `password` was sent |

### Dialysis schedules

`GET /dialysis-schedules` lists schedules: **active first**, then the newest. Both filters are optional:
`patient_id=12` and `is_active=true` (or `false`). A patient's current schedule is
`?patient_id=12&is_active=true` (an empty list = none).

```json
[{ "id": 3, "decision_id": 9, "patient_id": 12, "patient_name": "Mariam Nabil", "doctor_id": 4,
   "doctor_name": "Dina Adel", "days_of_week": ["saturday", "tuesday"], "start_time": "08:00:00",
   "duration_minutes": 240, "start_date": "2026-12-23", "end_date": "2027-01-21", "is_active": true,
   "created_at": "2026-12-22T09:15:00Z" }]
```

`GET /dialysis-schedules/{id}` returns the same object **plus `sessions`** (by date, same shape as the sessions
below). So do `POST /dialysis-schedules` and `POST /dialysis-schedules/{id}/end`. Unknown id: **404**.

`patient_name` is new on every schedule. It is `null` if the patient's record was deleted.

### A patient chooses their dialysis days

When a doctor orders dialysis (`POST /appointments/{id}/decisions` with `decision_type: "dialysis"`), the
**patient** picks the days themselves. Reception can still do it for them (send `patient_id`).

1. Open decisions: `GET /patients/me/decisions` (the dialysis ones whose `end_date` is today or later)
   minus the ones already used by a schedule: `GET /patients/me/dialysis-schedules` (each has `decision_id`).
2. Book: `POST /dialysis-schedules` **without** `patient_id` (the patient comes from the sign-in):

```json
{ "decision_id": 9, "days_of_week": ["saturday", "tuesday"], "start_time": "08:00", "start_date": "2026-12-26" }
```

**201** with the schedule and every session until the decision's `end_date`; the supervising doctor is the
doctor who decided. Errors: `patient_id` sent by a patient → **422**; not as many days as
`sessions_per_week` → **422**; the decision is already used → **409**; another patient's decision → **404**.

3. Show it: `GET /patients/me/dialysis-schedules` (the first item, if `is_active`). The sessions are in
   `GET /patients/me/dialysis-sessions`.

An employee reads one patient's schedules with `GET /patients/{id}/dialysis-schedules` (unknown patient:
**404**); a patient gets **403** there.

### Dialysis sessions: one day, a range, one patient

`GET /dialysis-sessions` takes any of these filters, all optional:

| Filter | Example | Meaning |
| --- | --- | --- |
| `date` | `?date=2026-12-23` | one day: the nurses' day list (same as `from` = `to` = that day) |
| `from`, `to` | `?from=2026-12-23&to=2027-01-22` | a range, both days included. Upcoming tab: `from` = tomorrow; past tab: `to` = yesterday |
| `patient_id` | `?patient_id=12` | only that patient's sessions |

Sorted by date, then start time. Each session: `id, schedule_id, patient_id, patient_name, session_date, status,
doctor_id, doctor_name, machine_id, started_at, ended_at, pre_weight_kg, post_weight_kg, pre_bp_systolic,
pre_bp_diastolic, post_bp_systolic, post_bp_diastolic, fluid_removed_ml, notes`. `to` before `from`: **422**
`'to' must be the same day as 'from' or later`.

A scheduled session can be **completed, marked missed or cancelled at any time**, also before its start
(a demo needs no waiting): `POST /dialysis-sessions/{id}/complete`, `/missed`, `/cancel`. `complete` still
needs `started_at` on the session's own day and `ended_at` after it (else **422**). A session that is no
longer scheduled can't change (**409**).

### Operations: list, one, rename, remove a team doctor

`GET /operations` lists operations, soonest first. Filters: `patient_id=12`, and `status` (repeat it:
`&status=scheduled&status=completed`). Each operation: `id, decision_id, patient_id, patient_name, operation_name,
scheduled_at, status, outcome, notes, team: [{doctor_id, doctor_name, team_role}]`. Planned tab:
`?status=scheduled`. Past tab: `?status=completed&status=cancelled`.

`GET /operations/{id}` returns one operation (404 if unknown), so the page no longer needs `?patient=`.

`PATCH /operations/{id}` with `{ "operation_name": "AV fistula creation, left arm" }` renames it (2–150 characters).
Allowed for staff, the admin, and the doctors of its team.

`DELETE /operations/{id}/team/{doctor_id}` removes a doctor from the team. Allowed for a doctor of the team and the
admin. It answers 200 with the operation.

| Fail | `message` |
| --- | --- |
| **403** | a doctor who is not in the team (rename, remove), or staff (remove) |
| **404** | `This doctor is not in the team` |
| **409** | `An operation needs at least one doctor: add another before removing this one` |
| **409** | the operation is already done or not done (rename, remove) |

### Delete a patient file

`DELETE /patients/{patient_id}/files/{file_id}` (admin, doctor, staff) answers **204**. The file is removed from
the list and from the disk. If the file is unknown, or belongs to another patient: **404** `File not found`.

Files (`POST /patients/{id}/files`, `GET /patients/{id}/files`) now also have `uploaded_by_id` and
`uploaded_by_name`. Both are `null` if that employee's account was deleted.

### The desk gives a patient a login (admin, staff)

For a patient on file who is at the desk, so no phone code is needed.

`GET /patients/{patient_id}/account` returns `{ "email": "mariam@example.com" }`, or `{ "email": null }` if the
patient has no login yet.

`POST /patients/{patient_id}/account` with `{ "email": "mariam@example.com", "password": "password123" }` answers
**201** `{ "email": "mariam@example.com" }`. The patient can then sign in with `POST /auth/login`. The email is
stored trimmed and in lower case.

| Fail | When |
| --- | --- |
| **403** | a doctor or a patient calling it |
| **404** `Patient not found` | unknown id, or the id isn't a patient's |
| **409** `This patient already has a login` | the patient already has one |
| **409** | the email is already used by another login |
| **422** | the email isn't valid, or the password is under 8 characters |

