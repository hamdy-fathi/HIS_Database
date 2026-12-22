import { cache } from "react";
import { API_URL, apiFetch, readApiError, toFormFieldErrors } from "@/lib/api-client";
import { findUser, getMockDatabase, getMockFileUrl } from "@/mocks/database";
import { saveMockEmployee } from "@/mocks/employees";
import { isMockMode } from "@/mocks/mode";
import { saveMockPhoto } from "@/mocks/patients";
import type {
  DayOfWeek,
  Doctor,
  DoctorCalendar,
  DoctorInput,
  DoctorOwner,
  DoctorRecord,
  OwnProfileInput,
  WeeklyHours,
  WeeklyHoursInput,
} from "@/modules/doctors/types";
import type { DoctorFieldErrors, HoursField, HoursFieldErrors, OwnProfileFieldErrors } from "@/modules/doctors/validation";
import { EMPLOYEE_API_FIELDS, readEmployeeSaveErrors, toEmployeeBody } from "@/modules/staff/api";
import type { Sex } from "@/lib/person-validation";

// The API's shapes (backend/app/schemas/employee.py, availability.py, calendar.py).
type DoctorPublicRead = { id: number; full_name: string; specialty: string; bio: string | null; photo_url: string | null };
type DoctorRead = DoctorPublicRead & { nid: string; sex: Sex; birth_date: string; phone: string; email: string; salary: string };
type AvailabilityRead = { id: number; day_of_week: DayOfWeek; start_time: string; end_time: string };
type CalendarRead = { calendar_id: string | null; sync_enabled: boolean; share_with: string | null };

// API field name → form field name, to show the API's validation messages next to the right field.
const DOCTOR_FORM_FIELDS: Record<string, keyof DoctorFieldErrors> = { ...EMPLOYEE_API_FIELDS, specialty: "specialty", bio: "bio" };
const HOURS_FORM_FIELDS: Record<string, HoursField> = { day_of_week: "dayOfWeek", start_time: "startTime", end_time: "endTime" };

export type DoctorSaveResult = { doctorId: number; errors: null } | { doctorId: null; errors: DoctorFieldErrors };
// null: saved. Otherwise the problems to show: under a field, or for the whole form.
export type HoursSaveProblem = { errors: HoursFieldErrors; formError: string | null } | null;

function toPhotoUrl(photoUrl: string | null): string | null {
  // The API returns a path; the <img> loads it straight from the API (doctors' photos are public).
  return photoUrl ? `${API_URL}${photoUrl}` : null;
}

function toDoctor(doctor: DoctorPublicRead): Doctor {
  return {
    id: doctor.id,
    fullName: doctor.full_name,
    specialty: doctor.specialty,
    bio: doctor.bio,
    photoUrl: toPhotoUrl(doctor.photo_url),
  };
}

function toDoctorRecord(doctor: DoctorRead): DoctorRecord {
  return {
    ...toDoctor(doctor),
    nationalId: doctor.nid,
    sex: doctor.sex,
    dateOfBirth: doctor.birth_date,
    phone: doctor.phone,
    email: doctor.email,
    salary: doctor.salary,
  };
}

function toWeeklyHours(window: AvailabilityRead): WeeklyHours {
  // The API sends "09:00:00"; the forms and labels use "09:00".
  return { id: window.id, dayOfWeek: window.day_of_week, startTime: window.start_time.slice(0, 5), endTime: window.end_time.slice(0, 5) };
}

function toDoctorBody(input: DoctorInput): Record<string, unknown> {
  return { ...toEmployeeBody(input), specialty: input.specialty, bio: input.bio };
}

function toMockDoctor(userId: number): Doctor | null {
  const row = getMockDatabase().doctors.find((doctor) => doctor.user_id === userId);
  if (!row) return null;
  const user = findUser(userId);
  return { id: user.id, fullName: user.full_name, specialty: row.specialty, bio: row.bio, photoUrl: getMockFileUrl(user.photo_key) };
}

async function failWith(response: Response): Promise<never> {
  throw new Error((await readApiError(response)).message);
}

// ---------- the public list and profiles (anyone, visitors too) ----------

// Every doctor, by name. The API pages the list, so this reads every page.
// cache(): the landing page, lists and forms that ask in one render share one set of requests.
export const getDoctors = cache(async (): Promise<Doctor[]> => {
  if (isMockMode) {
    const database = getMockDatabase();
    const managersFirst = [...database.doctors].sort((first, second) => Number(second.is_manager) - Number(first.is_manager));
    return managersFirst.map((row) => toMockDoctor(row.user_id)!);
  }
  const pageSize = 100; // the API's largest page
  const doctors: Doctor[] = [];
  for (let page = 1; ; page++) {
    const response = await apiFetch(`/doctors?page=${page}&page_size=${pageSize}`);
    if (!response.ok) await failWith(response);
    const { items, total }: { items: DoctorPublicRead[]; total: number } = await response.json();
    doctors.push(...items.map(toDoctor));
    if (items.length === 0 || doctors.length >= total) return doctors;
  }
});

export async function getDoctorById(doctorId: number): Promise<Doctor | null> {
  if (isMockMode) return toMockDoctor(doctorId);
  const response = await apiFetch(`/doctors/${doctorId}`);
  if (response.status === 404) return null;
  if (!response.ok) await failWith(response);
  return toDoctor(await response.json());
}

// ---------- the full record (the admin: any doctor; a doctor: "me") ----------

export async function getDoctorRecord(owner: DoctorOwner): Promise<DoctorRecord | null> {
  if (isMockMode) {
    if (owner === "me") return null; // /my-profile is only on the real API
    const database = getMockDatabase();
    const doctor = toMockDoctor(owner);
    const row = database.doctors.find((candidate) => candidate.user_id === owner);
    const account = database.auth_accounts.find((candidate) => candidate.user_id === owner);
    if (!doctor || !row || !account) return null;
    const user = findUser(doctor.id);
    return {
      ...doctor,
      nationalId: user.nid,
      sex: user.sex,
      dateOfBirth: user.birth_date,
      phone: user.phone,
      email: account.email,
      salary: row.salary,
    };
  }
  const response = await apiFetch(owner === "me" ? "/doctors/me" : `/doctors/${owner}/record`);
  if (response.status === 404) return null;
  if (!response.ok) await failWith(response);
  return toDoctorRecord(await response.json());
}

export async function createDoctor(input: DoctorInput, password: string): Promise<DoctorSaveResult> {
  if (isMockMode) {
    const result = saveMockEmployee(null, "doctor", input, password);
    if (result.errors) return { doctorId: null, errors: result.errors };
    getMockDatabase().doctors.push({
      user_id: result.userId,
      specialty: input.specialty,
      bio: input.bio,
      salary: input.salary,
      is_manager: false,
      google_calendar_id: null,
    });
    return { doctorId: result.userId, errors: null };
  }
  const response = await apiFetch("/doctors", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...toDoctorBody(input), password }),
  });
  if (!response.ok) return { doctorId: null, errors: await readEmployeeSaveErrors(response, DOCTOR_FORM_FIELDS) };
  return { doctorId: ((await response.json()) as DoctorRead).id, errors: null };
}

// Sends the whole form: an optional field left empty is cleared on the API.
export async function updateDoctor(doctorId: number, input: DoctorInput): Promise<DoctorSaveResult> {
  if (isMockMode) {
    const result = saveMockEmployee(doctorId, "doctor", input);
    if (result.errors) return { doctorId: null, errors: result.errors };
    Object.assign(getMockDatabase().doctors.find((row) => row.user_id === doctorId)!, {
      specialty: input.specialty,
      bio: input.bio,
      salary: input.salary,
    });
    return { doctorId, errors: null };
  }
  const response = await apiFetch(`/doctors/${doctorId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(toDoctorBody(input)),
  });
  if (!response.ok) return { doctorId: null, errors: await readEmployeeSaveErrors(response, DOCTOR_FORM_FIELDS) };
  return { doctorId, errors: null };
}

// The doctor's own phone and bio (PUT /doctors/me). The rest of the record is the admin's.
export async function updateOwnProfile(input: OwnProfileInput): Promise<OwnProfileFieldErrors | null> {
  const response = await apiFetch("/doctors/me", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone: input.phone, bio: input.bio }),
  });
  if (response.ok) return null;
  const { fieldErrors } = await readApiError(response);
  if (response.status !== 422) await failWith(response);
  return toFormFieldErrors(fieldErrors, { phone: "phone", bio: "bio" } as const);
}

// Uploads or replaces the photo. Returns the problem to show, or null when it worked.
export async function uploadDoctorPhoto(owner: DoctorOwner, photo: File): Promise<string | null> {
  if (isMockMode && owner !== "me") {
    await saveMockPhoto(owner, photo);
    return null;
  }
  const formData = new FormData();
  formData.append("photo", photo);
  const response = await apiFetch(`/doctors/${owner}/photo`, { method: "PUT", body: formData });
  if (response.ok) return null;
  return (await readApiError(response)).message;
}

// ---------- weekly hours (no made-up data: these screens are only on the real API) ----------

export async function getWeeklyHours(owner: DoctorOwner): Promise<WeeklyHours[]> {
  const response = await apiFetch(`/doctors/${owner}/availability`);
  if (!response.ok) await failWith(response);
  return ((await response.json()) as AvailabilityRead[]).map(toWeeklyHours);
}

// 422: a field (or the whole window) breaks a rule. 409: it overlaps other hours, or visits are
// booked inside the old window. 404: the window is gone. All are shown on the form.
async function readHoursProblem(response: Response): Promise<HoursSaveProblem> {
  if (response.ok) return null;
  const { message, fieldErrors } = await readApiError(response);
  if (response.status === 422) {
    const errors = toFormFieldErrors(fieldErrors, HOURS_FORM_FIELDS);
    // A rule about the whole window (end after start) has no field: it comes as "undefined".
    const windowError = fieldErrors.undefined ?? null;
    return { errors, formError: windowError ?? (Object.keys(errors).length > 0 ? null : message) };
  }
  if (response.status === 409 || response.status === 404) return { errors: {}, formError: message };
  return failWith(response);
}

export async function saveWeeklyHours(owner: DoctorOwner, hoursId: number | null, input: WeeklyHoursInput): Promise<HoursSaveProblem> {
  const response = await apiFetch(`/doctors/${owner}/availability${hoursId === null ? "" : `/${hoursId}`}`, {
    method: hoursId === null ? "POST" : "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ day_of_week: input.dayOfWeek, start_time: input.startTime, end_time: input.endTime }),
  });
  return readHoursProblem(response);
}

// Returns why the window can't be removed (visits are booked inside it), or null when it is gone.
export async function deleteWeeklyHours(owner: DoctorOwner, hoursId: number): Promise<string | null> {
  const response = await apiFetch(`/doctors/${owner}/availability/${hoursId}`, { method: "DELETE" });
  if (response.ok || response.status === 404) return null;
  const { message } = await readApiError(response);
  if (response.status === 409) return message;
  throw new Error(message);
}

// ---------- the Google calendar link (also only on the real API) ----------

export async function getDoctorCalendar(owner: DoctorOwner): Promise<DoctorCalendar | null> {
  const response = await apiFetch(`/doctors/${owner}/calendar`);
  if (response.status === 404) return null;
  if (!response.ok) await failWith(response);
  const calendar: CalendarRead = await response.json();
  return { calendarId: calendar.calendar_id, syncEnabled: calendar.sync_enabled, shareWith: calendar.share_with };
}

// Returns the problem to show (not shared with the robot, a wrong ID, Google not answering), or null.
export async function setDoctorCalendar(owner: DoctorOwner, calendarId: string): Promise<string | null> {
  const response = await apiFetch(`/doctors/${owner}/calendar`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ calendar_id: calendarId }),
  });
  if (response.ok) return null;
  const { message, fieldErrors } = await readApiError(response);
  if (response.status === 422 || response.status === 503) return fieldErrors.calendar_id ?? message;
  throw new Error(message);
}

export async function removeDoctorCalendar(owner: DoctorOwner): Promise<void> {
  const response = await apiFetch(`/doctors/${owner}/calendar`, { method: "DELETE" });
  if (!response.ok && response.status !== 404) await failWith(response);
}
