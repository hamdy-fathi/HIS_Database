"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { keepErrors, readText } from "@/lib/form-data";
import { validatePhone } from "@/lib/person-validation";
import { isMockMode } from "@/mocks/mode";
import {
  claimPatientLogin,
  createPatientLogin,
  logIn,
  logOut,
  registerPatientAccount,
  requestClaimCode,
  requestPasswordResetCode,
  requestSignUpCode,
  requireAccess,
  resetPassword,
  signUpPatient,
} from "@/modules/auth/api";
import { getHomePath } from "@/modules/auth/permissions";
import {
  readNationalId,
  readNewLogin,
  readNewPassword,
  validateCode,
  type LoginFieldErrors,
  type PhoneCodeErrors,
  type RegistrationErrors,
} from "@/modules/auth/validation";
import { getPatientUrl } from "@/modules/patients/list-url";
import type { PatientInput } from "@/modules/patients/types";
import { readPatientDetails } from "@/modules/patients/validation";

export type LogInState = {
  error: string | null;
  email: string; // sent back so the form keeps what the user typed
};

export async function logInAction(_state: LogInState, formData: FormData): Promise<LogInState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  if (!email.trim() || !password) {
    return { error: "Enter your email and password.", email };
  }

  const user = await logIn(email, password);
  if (!user) {
    return { error: "Wrong email or password.", email };
  }

  redirect(getHomePath(user));
}

export async function logOutAction(): Promise<void> {
  await logOut();
  redirect("/login");
}

// "code": the code was texted, and the form asks for it (the API only; mock mode registers in one step).
export type RegistrationState = {
  step: "details" | "code";
  errors: RegistrationErrors;
  values: PatientInput & { email: string }; // sent back so the form keeps what was typed, except passwords
};

// A new patient registers themselves: their record and login, then their own area. On the API the
// first send texts a code to their phone, and the second sends the form again with the code.
// Every field stays on the form between the two, so a detail can still be corrected.
export async function registerAccountAction(state: RegistrationState, formData: FormData): Promise<RegistrationState> {
  const patient = readPatientDetails(formData);
  const login = readNewLogin(formData);
  const values = { ...patient.values, email: login.email };
  const errors = { ...patient.errors, ...login.errors };
  if (Object.keys(errors).length > 0) return { ...state, errors, values };

  if (isMockMode) {
    const saveErrors = await registerPatientAccount(patient.values, login);
    if (saveErrors) return { ...state, errors: saveErrors, values };
    redirect("/my-record?done=registered");
  }

  if (formData.get("step") !== "verify") {
    const phoneError = await requestSignUpCode(patient.values.phone);
    if (phoneError) return { step: "details", errors: { phone: phoneError }, values };
    return { step: "code", errors: {}, values };
  }

  const code = readText(formData, "code");
  const codeError = validateCode(code);
  if (codeError) return { step: "code", errors: { code: codeError }, values };

  const saveErrors = await signUpPatient(patient.values, login, code);
  if (saveErrors) return { step: "code", errors: saveErrors, values };
  redirect("/my-record?done=registered");
}

// The "Send a new code" buttons. Each returns the problem to show, or null when a code was sent.
export async function resendSignUpCodeAction(formData: FormData): Promise<string | null> {
  const phone = readText(formData, "phone");
  return validatePhone(phone, true) ?? (await requestSignUpCode(phone));
}

export async function resendClaimCodeAction(formData: FormData): Promise<string | null> {
  const { nationalId, error } = readNationalId(formData);
  return error ?? (await requestClaimCode(nationalId));
}

export async function resendPasswordResetCodeAction(formData: FormData): Promise<string | null> {
  const { nationalId, error } = readNationalId(formData);
  return error ?? (await requestPasswordResetCode(nationalId));
}

// The two-step forms that start from a national ID: "code" once a code was asked for it, "done"
// once the password is changed. The ID and email are sent back so the form keeps them.
export type PhoneCodeState = {
  step: "nationalId" | "code" | "done";
  nationalId: string;
  email: string;
  errors: PhoneCodeErrors;
};

// Step 1 of both forms. The API answers the same whether or not the ID is on file, so the form
// can't say either: it says where the code went if it was.
async function askForCode(
  formData: FormData,
  requestCode: (nationalId: string) => Promise<string | null>,
): Promise<PhoneCodeState> {
  const { nationalId, error } = readNationalId(formData);
  const sendError = error ?? (await requestCode(nationalId));
  if (sendError) return { step: "nationalId", nationalId, email: "", errors: { nationalId: sendError } };
  return { step: "code", nationalId, email: "", errors: {} };
}

// A patient already on file gets a login for their record, and is signed in.
export async function claimLoginAction(state: PhoneCodeState, formData: FormData): Promise<PhoneCodeState> {
  if (isMockMode) throw new Error("Claiming a login needs the API");
  if (state.step === "nationalId") return askForCode(formData, requestClaimCode);

  const code = readText(formData, "code");
  const { email, password, errors } = readNewLogin(formData);
  const allErrors = keepErrors({ code: validateCode(code), ...errors });
  if (Object.keys(allErrors).length > 0) return { ...state, email, errors: allErrors };

  const saveErrors = await claimPatientLogin(state.nationalId, code, { email, password });
  if (saveErrors) return { ...state, email, errors: saveErrors };
  redirect("/my-record?done=claimed");
}

// Anyone with a login sets a new password. They sign in with it afterwards.
export async function resetPasswordAction(state: PhoneCodeState, formData: FormData): Promise<PhoneCodeState> {
  if (isMockMode) throw new Error("Resetting a password needs the API");
  if (state.step === "nationalId") return askForCode(formData, requestPasswordResetCode);

  const code = readText(formData, "code");
  const { password, errors } = readNewPassword(formData);
  const allErrors = keepErrors({ code: validateCode(code), ...errors });
  if (Object.keys(allErrors).length > 0) return { ...state, errors: allErrors };

  const saveErrors = await resetPassword(state.nationalId, code, password);
  if (saveErrors) return { ...state, errors: saveErrors };
  return { ...state, step: "done", errors: {} };
}

export type PatientLoginState = { errors: LoginFieldErrors; email: string };

// Bound to one patient: createPatientLoginAction.bind(null, patientId)
export async function createPatientLoginAction(
  patientId: number,
  _state: PatientLoginState,
  formData: FormData,
): Promise<PatientLoginState> {
  await requireAccess("createPatientLogin");

  const { email, password, errors } = readNewLogin(formData);
  if (Object.keys(errors).length > 0) return { errors, email };

  const saveErrors = await createPatientLogin(patientId, { email, password });
  if (saveErrors) return { errors: saveErrors, email };

  revalidatePath("/", "layout");
  redirect(`${getPatientUrl(patientId)}?done=login`);
}
