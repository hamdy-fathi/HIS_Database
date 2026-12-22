"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAccess } from "@/modules/auth/api";
import { getDoctors } from "@/modules/doctors/api";
import { getOperationById, saveOperation } from "@/modules/operations/api";
import { getOperationUrl } from "@/modules/operations/urls";
import { readOperationForm, type OperationFieldErrors } from "@/modules/operations/validation";
import { getPatientById } from "@/modules/patients/api";

export type OperationState = { errors: OperationFieldErrors };

// Bound to one operation on the edit page, or to null for a new one.
export async function saveOperationAction(
  operationId: number | null,
  _state: OperationState,
  formData: FormData,
): Promise<OperationState> {
  await requireAccess("editOperations");

  const { input, errors } = readOperationForm(formData);
  if (Object.keys(errors).length > 0) return { errors };

  // The form can't change the patient of a saved operation, so the action doesn't either.
  const saved = operationId ? await getOperationById(operationId) : null;
  if (operationId && !saved) return { errors: { name: "This operation no longer exists." } };
  if (saved) input.patientId = saved.patient.id;

  const [patient, doctors] = await Promise.all([getPatientById(input.patientId), getDoctors()]);
  if (!patient) return { errors: { patientId: "This patient is no longer on file. Choose again." } };
  if (input.team.some((member) => !doctors.some((doctor) => doctor.id === member.doctorId))) {
    return { errors: { team: "One of these doctors is no longer on the list. Choose again." } };
  }

  const id = await saveOperation(operationId, input);
  revalidatePath("/", "layout"); // the patient's history and the dashboard show it too
  redirect(`${getOperationUrl(id)}?done=${operationId ? "saved" : "added"}`);
}
