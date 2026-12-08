"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStaff } from "@/modules/auth/api";
import { createPatient, deletePatient, updatePatient } from "@/modules/patients/api";
import { getPatientsListUrl, parsePage, parsePatientId, parseQuery } from "@/modules/patients/list-url";
import type { PatientInput } from "@/modules/patients/types";
import { readPatientForm, type PatientFieldErrors } from "@/modules/patients/validation";

export type PatientFormState = {
  errors: PatientFieldErrors;
  values: PatientInput; // sent back so the form keeps what the user typed after an error
};

// Every action checks the session itself: actions can be called directly, not only from our pages.
// After saving, each action returns to the list page the user came from (the form sends
// returnPage / returnQuery) and names the record, so the list can say what just happened.

export async function registerPatientAction(
  _state: PatientFormState,
  formData: FormData,
): Promise<PatientFormState> {
  await requireStaff();

  const { values, photo, errors } = readPatientForm(formData);
  if (Object.keys(errors).length > 0) return { errors, values };

  const patient = await createPatient(values, photo);
  revalidatePath("/patients");
  // New patients are listed first, so the list opens on page 1 with the new row highlighted.
  redirect(getPatientsListUrl({ status: "created", patientId: patient.id }));
}

// Bound to one patient on the edit page: updatePatientAction.bind(null, patientId)
export async function updatePatientAction(
  patientId: number,
  _state: PatientFormState,
  formData: FormData,
): Promise<PatientFormState> {
  await requireStaff();

  const { values, photo, removePhoto, errors } = readPatientForm(formData);
  if (Object.keys(errors).length > 0) return { errors, values };

  await updatePatient(patientId, values, photo, removePhoto);
  revalidatePath("/patients");
  redirect(
    getPatientsListUrl({
      page: parsePage(formData.get("returnPage")),
      query: parseQuery(formData.get("returnQuery")),
      status: "updated",
      patientId,
    }),
  );
}

// Called from the delete confirmation dialog's form (fields: patientId, returnPage, returnQuery).
export async function deletePatientAction(formData: FormData): Promise<void> {
  await requireStaff();

  const patientId = parsePatientId(formData.get("patientId"));
  if (patientId === null) throw new Error("Invalid patient ID");

  await deletePatient(patientId);
  revalidatePath("/patients");
  redirect(
    getPatientsListUrl({
      page: parsePage(formData.get("returnPage")),
      query: parseQuery(formData.get("returnQuery")),
      status: "deleted",
      patientId,
    }),
  );
}
