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
| `GET` | `/patients/me` | patient | 200 (own profile) |
| `GET` | `/patients/me/photo` | patient | 200 (image) |
| `GET` | `/patients/me/appointments?page=1&page_size=10` | patient | 200 |
| `GET` | `/patients/me/decisions?page=1&page_size=10` | patient | 200 |
| `GET` | `/patients/me/dialysis-sessions?page=1&page_size=10` | patient | 200 |
| `GET` | `/patients/me/operations?page=1&page_size=10` | patient | 200 |
| `GET` | `/patients/me/files?page=1&page_size=10` | patient | 200 |
| `GET` | `/patients/me/files/{file_id}` | patient | 200 (download) |
| `POST` | `/doctors` | admin | 201 |
| `POST` | `/staff` | admin | 201 |
| `POST` | `/contact-inquiries` | anyone (no sign-in) | 201 |
| `GET` | `/contact-inquiries?page=1&page_size=10&status=new` | admin, staff | 200 |
| `GET` | `/contact-inquiries/{id}` | admin, staff | 200 |
| `PATCH` | `/contact-inquiries/{id}` | admin, staff | 200 |

---

## 3. Errors — the two shapes

### Shape A — app errors (401, 403, 404, 409, 413, 415, 500)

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
| 413 | `file_too_large` | photo over 5 MB | show message next to the photo input |
| 415 | `unsupported_file_type` | photo isn't a real JPG / PNG / WebP | show message next to the photo input |
| 500 | `internal_error` | a bug or the database is down | show "Something went wrong, try again" |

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
JPG, PNG or WebP, max **5 MB**. Uploading again replaces the old photo.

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
| **413** file over 5 MB | `{"error": {"code": "file_too_large", "message": "The image must be 5 MB or smaller"}}` |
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
  "bio": "Consultant nephrologist"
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
| `/patients/me/appointments` | `id, type, status, doctor_id, doctor_name, scheduled_at, ends_at, follow_up_of_id, outcome, notes, price_paid (EGP), booked_at` |
| `/patients/me/decisions` | `id, appointment_id, doctor_id, doctor_name, decision_type, sessions_per_week, duration_minutes, end_date, operation_name, notes, created_at` |
| `/patients/me/dialysis-sessions` | `id, schedule_id, session_date, status, doctor_id, doctor_name, machine_id, started_at, ended_at, pre_weight_kg, post_weight_kg (kg), pre_bp_systolic, pre_bp_diastolic, post_bp_systolic, post_bp_diastolic (mmHg), fluid_removed_ml (mL), notes` |
| `/patients/me/operations` | `id, decision_id, operation_name, scheduled_at, status, outcome, notes, team: [{doctor_id, doctor_name, team_role}]` |
| `/patients/me/files` | `id, file_kind, original_filename, mime_type, uploaded_at` — download with `/patients/me/files/{id}` |

`/patients/me/files/{id}` → **404** `File not found` if the file doesn't exist **or** belongs to someone else.

### `POST /auth/password-reset/request` then `POST /auth/password-reset/verify` — forgot the password (any role)

Step 1 body: `{ "nid": "29001011234567" }` → **always 204**, also for an unknown ID (on purpose). Show: "If this ID has an account, a code was sent to its phone."
Step 2 body: `{ "nid": "...", "code": "000000", "new_password": "my-new-password" }` (8–128 chars) → **204**: the password is changed, **every device is signed out** and the cookies are cleared. Then send the user to the login page.

| Fail | `message` |
| --- | --- |
| **401** unknown ID, no login, deactivated, or wrong code (one message on purpose) | `Invalid national ID or code` |
| **422** | bad field (e.g. password shorter than 8) |

