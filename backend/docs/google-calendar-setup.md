# Google Calendar sync — setup and demo

HIS copies each doctor's visits into that doctor's own Google Calendar. It is **one-way**:
HIS → Google. Changes made in Google are never copied back.

| In HIS | In the doctor's Google Calendar |
| --- | --- |
| Book a consultation or a follow-up | an event is added: "Consultation: Mariam Nabil", 30 minutes, Cairo time |
| Reschedule | the same event moves to the new time |
| Cancel | the event is deleted |
| Complete | nothing changes (the event stays as a record) |

If Google is down, **the booking still works**. The event is only missing, a warning is printed
in the backend terminal, and the visit's next reschedule adds the event.

Without a key file, the sync is off. Everything else works the same, and nothing is sent to Google.

---

## 1. One Google robot account for HIS (once, by one teammate)

HIS signs in to Google as a **service account**: a robot Google account with a key file.

1. Open <https://console.cloud.google.com>, sign in, and create a project, e.g. `HIS Renal`.
   Use a personal Google account. University or company accounts often block step 5.
2. **APIs & Services → Library** → search "Google Calendar API" → **Enable**.
3. **IAM & Admin → Service Accounts → Create service account**. Name it `his-calendar`, skip the roles, then **Done**.
4. Open the new account. Its email (e.g. `his-calendar@his-renal.iam.gserviceaccount.com`)
   is the **robot email** that doctors share their calendars with.
5. **Keys → Add key → Create new key → JSON**. A file downloads.
6. Save it as `backend/secrets/google-calendar-key.json`. Git ignores `backend/secrets/`.
   The file is a password: never commit it, never paste it in a chat. Share it with teammates privately.
7. Add this line to `backend/.env`, then restart the backend:

   ```
   GOOGLE_CALENDAR_KEY_FILE="secrets/google-calendar-key.json"
   ```

   A wrong path stops the server with an error that names `google_calendar_key_file`.

## 2. Each doctor: share a calendar with HIS

1. In <https://calendar.google.com>, make a test calendar for the demo:
   **Other calendars → + → Create new calendar**, e.g. `HIS — Dr Dina`.
2. Open its **Settings and sharing → Share with specific people or groups → Add people**.
   Add the robot email and choose **Make changes to events**.
   The robot email is also returned by `GET /doctors/{doctor_id}/calendar` as `share_with`.
3. On the same page, under **Integrate calendar**, copy the **Calendar ID**
   (`…@group.calendar.google.com`).
4. Signed in as the **admin**, save it for that doctor: `PUT /doctors/{doctor_id}/calendar` with
   `{"calendar_id": "…"}` (a doctor can also save their own: `PUT /doctors/me/calendar`).
   The doctor's upcoming visits are copied into the calendar right away.
   To change it, `PUT` a new ID: the upcoming visits move to the new calendar.
   To remove it, `DELETE /doctors/{doctor_id}/calendar`: the upcoming visits are taken out of it.
   HIS asks Google first whether it can add events there. A 422 says what to fix.

## 3. The demo (what the statement asks for)

1. Open the doctor's Google Calendar next to HIS (or next to <http://localhost:8000/docs>).
2. **Book** a visit with that doctor → refresh Google Calendar → the event is there.
3. **Reschedule** it → the event moves.
4. **Cancel** it → the event is gone.
5. Optional, "Google is down": turn off Wi-Fi and book → the booking still works, and the terminal shows
   `Visit 7 is saved, but not in Google Calendar: …`. Turn Wi-Fi back on and reschedule that visit:
   the event appears.

---

## How it works (for the discussion)

| Part | What it does |
| --- | --- |
| `app/core/google_calendar.py` | The only file that knows Google: sign in, add / move / delete an event, check access. Another calendar service would replace only this file. |
| `app/services/calendar_service.py` | Saves the doctor's calendar ID, and decides whether to add, move or delete the event. |
| `app/services/appointment_service.py` | Calls it right after a booking, reschedule or cancel is saved. |
| `doctors.google_calendar_id` | The calendar the doctor shared. |
| `appointments.google_event_id` | The id of the visit's event in Google. Empty if Google missed it, and cleared once the event is deleted. |

- **Sign-in:** the robot signs a short JWT with the private key in its key file. Google answers with
  an access token that lasts 1 hour. HIS reuses it for every call, and the `google-auth` library gets a new one when it expires.
- **Least access:** the robot asks only for `calendar.events`. It can't read or change a calendar's
  settings or who it is shared with, and it only reaches calendars a doctor shared with it.
- **Why after the save:** Google can take seconds to answer. Calling it after the commit means the
  doctor's booking lock isn't held while waiting, and a Google error can't undo the booking.
  Each call waits 10 seconds at most.
- **Why a robot, not each doctor signing in to Google:** there are no per-doctor Google passwords or tokens to store.
  The doctor only shares a calendar, and the one column we have is enough.
- **Limits:**
  - Changes made in Google are not read back.
  - If a doctor switches to another calendar, old events stay in the old one.
  - The patient's name is written into the doctor's own calendar.
