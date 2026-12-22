"use server";

import { redirect } from "next/navigation";
import { DEMO_PASSWORD } from "@/mocks/demo-accounts";
import { isMockMode } from "@/mocks/mode";
import { logIn } from "@/modules/auth/api";
import { getHomePath } from "@/modules/auth/permissions";

// The login page's demo buttons. Does nothing unless the server was started in mock mode.
export async function demoSignInAction(formData: FormData): Promise<void> {
  const user = isMockMode ? await logIn(String(formData.get("email")), DEMO_PASSWORD) : null;
  redirect(user ? getHomePath(user) : "/login");
}
