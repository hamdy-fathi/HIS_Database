"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { readFile, readText } from "@/lib/form-data";
import { validatePhoto } from "@/lib/photo";
import type { ConfirmState } from "@/components/ui/ConfirmButton";
import { requireAccess } from "@/modules/auth/api";
import { readNewLogin } from "@/modules/auth/validation";
import {
  createDoctor,
  deleteWeeklyHours,
  removeDoctorCalendar,
  saveWeeklyHours,
  setDoctorCalendar,
  updateDoctor,
  updateOwnProfile,
  uploadDoctorPhoto,
} from "@/modules/doctors/api";
import type { DoctorOwner } from "@/modules/doctors/types";
import {
  readDoctorDetails,
  readOwnProfile,
  readWeeklyHours,
  validateCalendarId,
  type DoctorFieldErrors,
  type HoursFieldErrors,
  type OwnProfileFieldErrors,
} from "@/modules/doctors/validation";

export type DoctorFormState = { errors: DoctorFieldErrors };
export type OwnProfileFormState = { errors: OwnProfileFieldErrors };
export type HoursFormState = { errors: HoursFieldErrors; formError: string | null };
export type CalendarFormState = { error: string | null };

// The page that shows a doctor's hours and calendar: the admin's edit page, or the doctor's own.
function getSchedulePage(owner: DoctorOwner): string {
  return owner === "me" ? "/my-profile" : `/doctors/${owner}/edit`;
}

// The admin looks after any doctor's hours and calendar; a doctor only their own ("me").
async function requireScheduleAccess(owner: DoctorOwner): Promise<void> {
  await requireAccess(owner === "me" ? "editOwnDoctorProfile" : "manageDoctorSchedules");
}

// After a change: a doctor's name, photo and hours show on visits, free times and the home page.
function finish(owner: DoctorOwner, done: string): never {
  revalidatePath("/", "layout");
  redirect(`${getSchedulePage(owner)}?done=${done}`);
}

// Bound to one doctor on the edit page, or to null for a new one, who also gets a password.
export async function saveDoctorAction(doctorId: number | null, _state: DoctorFormState, formData: FormData): Promise<DoctorFormState> {
  await requireAccess("manageAccounts");

  const { values, errors } = readDoctorDetails(formData);
  const login = doctorId === null ? readNewLogin(formData) : null;
  const photo = readFile(formData, "photo");
  const photoError = validatePhoto(photo);
  const allErrors: DoctorFieldErrors = { ...errors, ...login?.errors, ...(photoError && { photo: photoError }) };
  if (Object.keys(allErrors).length > 0) return { errors: allErrors };

  const result = doctorId === null ? await createDoctor(values, login!.password) : await updateDoctor(doctorId, values);
  if (result.errors) return { errors: result.errors };
  const uploadError = photo ? await uploadDoctorPhoto(result.doctorId, photo) : null;

  revalidatePath("/", "layout");
  // The doctor is saved either way; a refused photo is said on the edit page, where it can be chosen again.
  if (uploadError) redirect(`/doctors/${result.doctorId}/edit?done=photo-failed`);
  redirect(`/doctors/${result.doctorId}?done=${doctorId === null ? "added" : "saved"}`);
}

// The signed-in doctor's own phone, bio and photo.
export async function saveOwnProfileAction(_state: OwnProfileFormState, formData: FormData): Promise<OwnProfileFormState> {
  await requireAccess("editOwnDoctorProfile");

  const { values, errors } = readOwnProfile(formData);
  const photo = readFile(formData, "photo");
  const photoError = validatePhoto(photo);
  if (photoError) errors.photo = photoError;
  if (Object.keys(errors).length > 0) return { errors };

  const saveErrors = await updateOwnProfile(values);
  if (saveErrors) return { errors: saveErrors };
  const uploadError = photo ? await uploadDoctorPhoto("me", photo) : null;
  if (uploadError) return { errors: { photo: uploadError } };

  finish("me", "profile-saved");
}

// Bound to whose hours, and to one window (changing it) or null (adding one).
export async function saveHoursAction(
  owner: DoctorOwner,
  hoursId: number | null,
  _state: HoursFormState,
  formData: FormData,
): Promise<HoursFormState> {
  await requireScheduleAccess(owner);

  const { values, errors } = readWeeklyHours(formData);
  if (Object.keys(errors).length > 0) return { errors, formError: null };

  const problem = await saveWeeklyHours(owner, hoursId, values);
  if (problem) return problem;

  finish(owner, hoursId === null ? "hours-added" : "hours-saved");
}

// Bound to whose hours and the window, for ConfirmButton.
export async function deleteHoursAction(owner: DoctorOwner, hoursId: number): Promise<ConfirmState> {
  await requireScheduleAccess(owner);

  const error = await deleteWeeklyHours(owner, hoursId);
  if (error) return { error };

  finish(owner, "hours-removed");
}

export async function saveCalendarAction(owner: DoctorOwner, _state: CalendarFormState, formData: FormData): Promise<CalendarFormState> {
  await requireScheduleAccess(owner);

  const calendarId = readText(formData, "calendarId");
  const error = validateCalendarId(calendarId) ?? (await setDoctorCalendar(owner, calendarId));
  if (error) return { error };

  finish(owner, "calendar-saved");
}

export async function removeCalendarAction(owner: DoctorOwner): Promise<ConfirmState> {
  await requireScheduleAccess(owner);
  await removeDoctorCalendar(owner);
  finish(owner, "calendar-removed");
}
