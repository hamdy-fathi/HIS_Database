import { keepErrors, readText } from "@/lib/form-data";
import {
  validateDateOfBirth,
  validateEmail,
  validateFullName,
  validateNationalId,
  validatePhone,
  validateSex,
  type AgeLimits,
} from "@/lib/person-validation";
import type { StaffInput } from "@/modules/staff/types";

const SALARY_PATTERN = /^\d{1,8}(\.\d{1,2})?$/; // NUMERIC(10, 2)

export type StaffFieldErrors = Partial<Record<keyof StaffInput | "password" | "passwordAgain", string>>;

// The details every employee has. The doctor form reads these and adds its own. ageLimits: STAFF_AGE
// or DOCTOR_AGE, because a doctor starts work later.
export function readEmployeeDetails(
  formData: FormData,
  ageLimits: AgeLimits,
): { values: StaffInput; errors: StaffFieldErrors } {
  const values: StaffInput = {
    fullName: readText(formData, "fullName"),
    nationalId: readText(formData, "nationalId"),
    sex: readText(formData, "sex") as StaffInput["sex"],
    dateOfBirth: readText(formData, "dateOfBirth"),
    phone: readText(formData, "phone"),
    email: readText(formData, "email").toLowerCase(),
    salary: readText(formData, "salary"),
  };
  const errors = keepErrors<keyof StaffInput>({
    fullName: validateFullName(values.fullName),
    nationalId: validateNationalId(values.nationalId),
    sex: validateSex(values.sex),
    dateOfBirth: validateDateOfBirth(values.dateOfBirth, ageLimits),
    phone: validatePhone(values.phone, true),
    email: validateEmail(values.email),
    salary: SALARY_PATTERN.test(values.salary) ? undefined : "Enter the monthly salary in EGP, for example 12000.",
  });
  return { values, errors };
}
