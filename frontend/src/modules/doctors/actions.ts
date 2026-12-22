"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { readFile } from "@/lib/form-data";
import { validatePhoto } from "@/lib/photo";
import { requireAccess } from "@/modules/auth/api";
import { readNewLogin } from "@/modules/auth/validation";
import { createDoctor, updateDoctor, uploadDoctorPhoto } from "@/modules/doctors/api";
import { readDoctorDetails, type DoctorFieldErrors } from "@/modules/doctors/validation";

export type DoctorFormState = { errors: DoctorFieldErrors };

// Bound to one doctor on the edit page, or to null for a new one, who also gets a password.
export async function saveDoctorAction(
  doctorId: number | null,
  _state: DoctorFormState,
  formData: FormData,
): Promise<DoctorFormState> {
  await requireAccess("manageAccounts");

  const { values, errors } = readDoctorDetails(formData);
  const login = doctorId === null ? readNewLogin(formData) : null;
  const photo = readFile(formData, "photo");
  const photoError = validatePhoto(photo);
  const allErrors: DoctorFieldErrors = { ...errors, ...login?.errors, ...(photoError && { photo: photoError }) };
  if (Object.keys(allErrors).length > 0) return { errors: allErrors };

  const result = doctorId === null ? await createDoctor(values, login!.password) : await updateDoctor(doctorId, values);
  if (result.errors) return { errors: result.errors };
  if (photo) await uploadDoctorPhoto(result.doctorId, photo);

  revalidatePath("/", "layout"); // a doctor's name and photo show on visits, sessions and the home page
  redirect(`/doctors/${result.doctorId}?done=${doctorId === null ? "added" : "saved"}`);
}
