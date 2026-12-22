"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createPatientLogin, logIn, logOut, registerPatientAccount, requireAccess } from "@/modules/auth/api";
import { getHomePath, isAvailable } from "@/modules/auth/permissions";
import { readNewLogin, type LoginFieldErrors, type RegistrationErrors } from "@/modules/auth/validation";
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

export type RegistrationState = {
  errors: RegistrationErrors;
  values: PatientInput & { email: string }; // sent back so the form keeps what was typed, except passwords
};

// A new patient registers themselves: their record and login in one step, then their own area.
export async function registerAccountAction(_state: RegistrationState, formData: FormData): Promise<RegistrationState> {
  if (!isAvailable("viewOwnRecord")) throw new Error("Registration has no backend endpoint yet");

  const patient = readPatientDetails(formData);
  const login = readNewLogin(formData);
  const values = { ...patient.values, email: login.email };
  const errors = { ...patient.errors, ...login.errors };
  if (Object.keys(errors).length > 0) return { errors, values };

  const saveErrors = await registerPatientAccount(patient.values, login);
  if (saveErrors) return { errors: saveErrors, values };

  redirect("/my-record?done=registered");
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
