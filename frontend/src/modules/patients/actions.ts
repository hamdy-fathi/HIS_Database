"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Decision, DecisionType } from "@/modules/appointments/types";
import { requireAccess } from "@/modules/auth/api";
import {
  createPatient,
  deletePatient,
  getOpenDecisions,
  getPatients,
  updateMyDetails,
  updatePatient,
  uploadPatientPhoto,
} from "@/modules/patients/api";
import {
  getEditPatientUrl,
  getPatientsListUrl,
  getPatientUrl,
  parsePage,
  parsePatientId,
} from "@/modules/patients/list-url";
import type { PatientInput, PatientSearchResult } from "@/modules/patients/types";
import {
  readOwnDetailsForm,
  readPatientForm,
  type OwnDetailsFieldErrors,
  type PatientFieldErrors,
} from "@/modules/patients/validation";

export type PatientFormState = {
  errors: PatientFieldErrors;
  values: PatientInput; // sent back so the form keeps what the user typed after an error
};

// Every action checks the session itself: actions can be called directly, not only from our pages.
// After saving, each action returns to the list page the user came from (the form sends
// returnPage) and names the record, so the list can say what just happened.

export async function registerPatientAction(
  _state: PatientFormState,
  formData: FormData,
): Promise<PatientFormState> {
  await requireAccess("editPatients");

  const { values, photo, errors } = readPatientForm(formData);
  if (Object.keys(errors).length > 0) return { errors, values };

  const result = await createPatient(values);
  if (result.errors) return { errors: result.errors, values };

  // The patient is saved before the photo is sent. If the photo fails, open the saved record so
  // staff can pick another photo there; registering again would fail on the national ID.
  if (photo && (await uploadPatientPhoto(result.patient.id, photo))) {
    redirect(getEditPatientUrl(result.patient.id, { photoFailed: true }));
  }

  revalidatePath("/patients");
  // New patients are listed first, so the list opens on page 1 with the new row highlighted.
  redirect(getPatientsListUrl({ status: "created", patientId: result.patient.id }));
}

// Bound to one patient on the edit page: updatePatientAction.bind(null, patientId)
export async function updatePatientAction(
  patientId: number,
  _state: PatientFormState,
  formData: FormData,
): Promise<PatientFormState> {
  await requireAccess("editPatients");

  const { values, photo, errors } = readPatientForm(formData);
  if (Object.keys(errors).length > 0) return { errors, values };

  const result = await updatePatient(patientId, values);
  if (result.errors) return { errors: result.errors, values };

  if (photo) {
    const photoError = await uploadPatientPhoto(patientId, photo);
    if (photoError) return { errors: { photo: `The details were saved, but not the photo: ${photoError}` }, values };
  }

  revalidatePath("/", "layout"); // the name and photo also show on visits, sessions and the profile
  if (formData.get("returnTo") === "profile") redirect(`${getPatientUrl(patientId)}?done=saved`);
  redirect(
    getPatientsListUrl({
      page: parsePage(formData.get("returnPage")),
      status: "updated",
      patientId,
    }),
  );
}

export type OwnDetailsFormState = { errors: OwnDetailsFieldErrors };

// The signed-in patient keeps how to reach them, and their photo, up to date.
export async function saveMyDetailsAction(_state: OwnDetailsFormState, formData: FormData): Promise<OwnDetailsFormState> {
  await requireAccess("editOwnRecord");

  const { values, photo, errors } = readOwnDetailsForm(formData);
  if (Object.keys(errors).length > 0) return { errors };

  const saveErrors = await updateMyDetails(values);
  if (saveErrors) return { errors: saveErrors };

  if (photo) {
    const photoError = await uploadPatientPhoto("me", photo);
    if (photoError) return { errors: { photo: `Your details were saved, but not the photo: ${photoError}` } };
  }

  revalidatePath("/", "layout"); // the phone and photo also show on the staff's screens
  redirect("/my-record?done=details");
}

export type DeletePatientState = { error: string | null };

// Called from the delete confirmation dialog's form (fields: patientId, returnPage).
// A patient with medical history can't be deleted: the dialog shows the reason and stays open.
export async function deletePatientAction(_state: DeletePatientState, formData: FormData): Promise<DeletePatientState> {
  await requireAccess("deletePatients");

  const patientId = parsePatientId(formData.get("patientId"));
  if (patientId === null) throw new Error("Invalid patient ID");

  const error = await deletePatient(patientId);
  if (error) return { error };

  revalidatePath("/patients");
  redirect(
    getPatientsListUrl({
      page: parsePage(formData.get("returnPage")),
      status: "deleted",
      patientId,
    }),
  );
}

// The patient picker's search, by name or ID. Returns only what the picker shows.
export async function searchPatientsAction(query: string): Promise<{ patients: PatientSearchResult[]; total: number }> {
  await requireAccess("viewPatients");
  const { patients, totalPatients } = await getPatients({ page: 1, query: query.trim() });
  return {
    patients: patients.slice(0, 6).map(({ id, fullName, photoUrl }) => ({ id, fullName, photoUrl })),
    total: totalPatients,
  };
}

// The decision picker asks for the chosen patient's decisions that can still be planned.
export async function getOpenDecisionsAction(patientId: number, type: DecisionType): Promise<Decision[]> {
  await requireAccess(type === "dialysis" ? "planDialysis" : "planOperations");
  if (!Number.isInteger(patientId) || patientId <= 0) return [];
  return getOpenDecisions(patientId, type);
}
