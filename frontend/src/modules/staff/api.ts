import { matchesWords } from "@/lib/search";
import { findUser, getMockDatabase } from "@/mocks/database";
import { saveMockEmployee, type EmployeeErrors } from "@/mocks/employees";
import type { StaffInput, StaffMember } from "@/modules/staff/types";

// Admins and staff, admins first. Doctors have their own list. query: words in the name, email or
// phone. Phase 2: GET /staff?q=.
export async function getStaffMembers(query = ""): Promise<StaffMember[]> {
  const database = getMockDatabase();
  const members = database.users.flatMap((user): StaffMember[] => {
    if (user.role !== "admin" && user.role !== "staff") return [];
    const account = database.auth_accounts.find((row) => row.user_id === user.id);
    return [{ id: user.id, role: user.role, fullName: user.full_name, email: account?.email ?? "", phone: user.phone }];
  });
  return members.filter((member) => matchesWords(`${member.fullName} ${member.email} ${member.phone}`, query));
}

// Phase 2: GET /staff/{id}. Null for admins too: they have no staff row to edit.
export async function getStaffForEdit(staffId: number): Promise<StaffInput | null> {
  const database = getMockDatabase();
  const staff = database.staff.find((row) => row.user_id === staffId);
  const account = database.auth_accounts.find((row) => row.user_id === staffId);
  if (!staff || !account) return null;
  const user = findUser(staffId);
  return {
    fullName: user.full_name,
    nationalId: user.nid,
    sex: user.sex,
    dateOfBirth: user.birth_date,
    phone: user.phone,
    email: account.email,
    salary: staff.salary,
  };
}

// Phase 2: POST /staff (it exists).
export async function createStaff(input: StaffInput, password: string): Promise<EmployeeErrors | null> {
  const result = saveMockEmployee(null, "staff", input, password);
  if (result.errors) return result.errors;
  getMockDatabase().staff.push({ user_id: result.userId, salary: input.salary });
  return null;
}

// Phase 2: PUT /staff/{id}.
export async function updateStaff(staffId: number, input: StaffInput): Promise<EmployeeErrors | null> {
  const result = saveMockEmployee(staffId, "staff", input);
  if (result.errors) return result.errors;
  getMockDatabase().staff.find((row) => row.user_id === staffId)!.salary = input.salary;
  return null;
}
