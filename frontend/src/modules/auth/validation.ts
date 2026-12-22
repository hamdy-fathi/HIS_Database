import { readText } from "@/lib/form-data";
import { validateEmail, validateNationalId, validatePassword } from "@/lib/person-validation";
import type { PatientFieldErrors } from "@/modules/patients/validation";

export type LoginField = "email" | "password" | "passwordAgain";
export type LoginFieldErrors = Partial<Record<LoginField, string>>;

// code: the 6-digit code texted to the phone (the API only; mock mode registers in one step).
// isOnFile: the national ID belongs to an existing record, so the person gets a login for it instead.
export type RegistrationErrors = PatientFieldErrors & LoginFieldErrors & { code?: string; isOnFile?: true };

// The two-step forms of people who prove who they are with a code texted to the phone on file:
// a patient getting a login for their record, and anyone who forgot their password.
export type PhoneCodeField = "nationalId" | "code" | LoginField;
export type PhoneCodeErrors = Partial<Record<PhoneCodeField, string>>;

const CODE_PATTERN = /^\d{6}$/;

export function validateCode(code: string): string | undefined {
  if (!CODE_PATTERN.test(code)) return "Enter the 6-digit code from the text message.";
}

// The national ID a code is asked for.
export function readNationalId(formData: FormData): { nationalId: string; error: string | undefined } {
  const nationalId = readText(formData, "nationalId");
  return { nationalId, error: validateNationalId(nationalId) };
}

// A new password, typed twice, without an email (a password reset).
export function readNewPassword(formData: FormData): { password: string; errors: LoginFieldErrors } {
  const password = String(formData.get("password") ?? "");
  const passwordError = validatePassword(password);
  if (passwordError) return { password, errors: { password: passwordError } };
  if (formData.get("passwordAgain") !== password) return { password, errors: { passwordAgain: "The two passwords are not the same." } };
  return { password, errors: {} };
}

// A new email and password, typed twice so a slip doesn't lock anyone out.
export function readNewLogin(formData: FormData): { email: string; password: string; errors: LoginFieldErrors } {
  const email = readText(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  const errors: LoginFieldErrors = {};

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  Object.assign(errors, readNewPassword(formData).errors);

  return { email, password, errors };
}
