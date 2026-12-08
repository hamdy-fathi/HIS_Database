"use server";

import { redirect } from "next/navigation";
import { logIn, logOut } from "@/modules/auth/api";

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

  const staff = await logIn(email, password);
  if (!staff) {
    return { error: "Wrong email or password.", email };
  }

  redirect("/patients");
}

export async function logOutAction(): Promise<void> {
  await logOut();
  redirect("/login");
}
