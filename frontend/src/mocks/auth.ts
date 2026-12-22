import { io } from "next/cache";
import { cookies } from "next/headers";
import { getMockDatabase } from "@/mocks/database";
import type { UserRow } from "@/mocks/tables";
import type { User } from "@/modules/auth/types";

// Sign-in for mock mode, used by modules/auth/api.ts. It keeps its own cookie, so a mock session
// can never be taken for a real one. getMockDatabase() throws when mock mode is off.
const SESSION_COOKIE = "his_mock_session";

function toUser(row: UserRow, email: string): User {
  return { id: row.id, role: row.role, fullName: row.full_name, email };
}

async function startSession(userId: number): Promise<void> {
  const token = crypto.randomUUID();
  getMockDatabase().sessions.set(token, userId);
  (await cookies()).set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/" });
}

export async function logInMockUser(email: string, password: string): Promise<User | null> {
  const database = getMockDatabase();
  const account = database.auth_accounts.find(
    (row) => row.email === email.trim().toLowerCase() && row.password === password && row.is_active,
  );
  const user = database.users.find((row) => row.id === account?.user_id);
  if (!account || !user) return null;
  await startSession(user.id);
  return toUser(user, account.email);
}

export async function logOutMockUser(): Promise<void> {
  const cookieStore = await cookies();
  getMockDatabase().sessions.delete(cookieStore.get(SESSION_COOKIE)?.value ?? "");
  cookieStore.delete(SESSION_COOKIE);
}

export async function getMockUser(): Promise<User | null> {
  // The real version waits for the API here, so Next.js knows the rest belongs to this one request
  // and may read the clock. Without a fetch, io() says the same.
  await io();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const database = getMockDatabase();
  const userId = database.sessions.get(token);
  const user = database.users.find((row) => row.id === userId);
  const account = database.auth_accounts.find((row) => row.user_id === userId);
  return user && account ? toUser(user, account.email) : null;
}
