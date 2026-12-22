import { findUser, getMockDatabase, getNextId } from "@/mocks/database";
import type { StaffInput } from "@/modules/staff/types";

export type EmployeeErrors = { nationalId?: string; email?: string };

// Saves the user and login that a doctor and a staff member share, with the API's duplicate checks.
// The doctors and staff modules then save their own row.
export function saveMockEmployee(
  userId: number | null,
  role: "doctor" | "staff",
  input: Omit<StaffInput, "salary">,
  password = "",
): { userId: number; errors: null } | { userId: null; errors: EmployeeErrors } {
  const database = getMockDatabase();
  const errors: EmployeeErrors = {};
  if (database.users.some((row) => row.nid === input.nationalId && row.id !== userId)) {
    errors.nationalId = "A person with this national ID already exists";
  }
  if (database.auth_accounts.some((row) => row.email === input.email && row.user_id !== userId)) {
    errors.email = "This email is already used by another account.";
  }
  if (errors.nationalId || errors.email) return { userId: null, errors };

  const details = {
    full_name: input.fullName,
    nid: input.nationalId,
    sex: input.sex || "female",
    birth_date: input.dateOfBirth,
    phone: input.phone,
  };
  if (userId === null) {
    const id = getNextId(database.users);
    database.users.push({ id, role, photo_key: null, created_at: new Date().toISOString(), ...details });
    database.auth_accounts.push({ user_id: id, email: input.email, password, is_active: true });
    return { userId: id, errors: null };
  }

  Object.assign(findUser(userId), details);
  database.auth_accounts.find((row) => row.user_id === userId)!.email = input.email;
  return { userId, errors: null };
}
