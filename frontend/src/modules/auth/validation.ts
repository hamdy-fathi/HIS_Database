import { readText } from "@/lib/form-data";
import { validateEmail, validatePassword } from "@/lib/person-validation";
import type { PatientFieldErrors } from "@/modules/patients/validation";

export type LoginField = "email" | "password" | "passwordAgain";
export type LoginFieldErrors = Partial<Record<LoginField, string>>;

// isOnFile: the national ID belongs to an existing record, so reception must make the login.
export type RegistrationErrors = PatientFieldErrors & LoginFieldErrors & { isOnFile?: true };

// A new email and password, typed twice so a slip doesn't lock anyone out.
export function readNewLogin(formData: FormData): { email: string; password: string; errors: LoginFieldErrors } {
  const email = readText(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  const errors: LoginFieldErrors = {};

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;
  else if (formData.get("passwordAgain") !== password) errors.passwordAgain = "The two passwords are not the same.";

  return { email, password, errors };
}
