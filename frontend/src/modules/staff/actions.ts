"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { STAFF_AGE } from "@/lib/person-validation";
import { requireAccess } from "@/modules/auth/api";
import { isAvailable } from "@/modules/auth/permissions";
import { readNewLogin } from "@/modules/auth/validation";
import { createStaff, updateStaff } from "@/modules/staff/api";
import { readEmployeeDetails, type StaffFieldErrors } from "@/modules/staff/validation";

export type StaffFormState = { errors: StaffFieldErrors };

// Bound to one staff member on the edit page (made-up data only), or to null for a new one, who
// also gets a password.
export async function saveStaffAction(staffId: number | null, _state: StaffFormState, formData: FormData): Promise<StaffFormState> {
  await requireAccess(staffId === null ? "manageAccounts" : "viewStaffList");

  const { values, errors } = readEmployeeDetails(formData, STAFF_AGE);
  const login = staffId === null ? readNewLogin(formData) : null;
  const allErrors: StaffFieldErrors = { ...errors, ...login?.errors };
  if (Object.keys(allErrors).length > 0) return { errors: allErrors };

  const saveErrors = staffId === null ? await createStaff(values, login!.password) : await updateStaff(staffId, values);
  if (saveErrors) return { errors: saveErrors };

  revalidatePath("/", "layout");
  // The real API has no staff list, so a new account is announced on the doctors page instead.
  if (!isAvailable("viewStaffList")) redirect("/doctors?done=staff-added");
  redirect(`/staff?done=${staffId === null ? "added" : "saved"}`);
}
