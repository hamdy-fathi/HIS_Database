import { apiFetch, fetchEveryPage, readApiError, toFormFieldErrors } from "@/lib/api-client";
import { matchesWords } from "@/lib/search";
import { findUser, getMockDatabase } from "@/mocks/database";
import { saveMockEmployee } from "@/mocks/employees";
import { isMockMode } from "@/mocks/mode";
import type { StaffInput, StaffMember } from "@/modules/staff/types";
import type { StaffFieldErrors } from "@/modules/staff/validation";

// What GET /staff lists and GET /staff/{id} returns.
type StaffMemberRead = { id: number; role: "admin" | "staff"; full_name: string; email: string; phone: string };
type StaffRead = Omit<StaffMemberRead, "role"> & { nid: string; sex: StaffInput["sex"]; birth_date: string; salary: string };

// API field name → form field name, for every employee. The doctors module adds its own fields.
export const EMPLOYEE_API_FIELDS: Record<string, keyof StaffFieldErrors> = {
  full_name: "fullName",
  nid: "nationalId",
  sex: "sex",
  birth_date: "dateOfBirth",
  phone: "phone",
  email: "email",
  salary: "salary",
  password: "password",
};

// The fields a doctor and a staff member share, as the API names them (StaffCreate, DoctorCreate).
export function toEmployeeBody(input: StaffInput): Record<string, unknown> {
  return {
    full_name: input.fullName,
    nid: input.nationalId,
    sex: input.sex,
    birth_date: input.dateOfBirth,
    phone: input.phone,
    email: input.email,
    salary: input.salary,
  };
}

// 422 → a message per field; 409 → the national ID or the email is taken. Anything else is unexpected.
export async function readEmployeeSaveErrors<Field extends string>(
  response: Response,
  formFields: Record<string, Field>,
): Promise<Partial<Record<Field | "nationalId" | "email", string>>> {
  type Errors = Partial<Record<Field | "nationalId" | "email", string>>;
  const { message, fieldErrors } = await readApiError(response);
  if (response.status === 409) return (message.toLowerCase().includes("email") ? { email: message } : { nationalId: message }) as Errors;
  if (response.status !== 422) throw new Error(message);
  return toFormFieldErrors<Field | "nationalId" | "email">(fieldErrors, formFields);
}

// POST /staff. Returns the problems to show, or null when it worked.
export async function createStaff(input: StaffInput, password: string): Promise<StaffFieldErrors | null> {
  if (isMockMode) {
    const result = saveMockEmployee(null, "staff", input, password);
    if (result.errors) return result.errors;
    getMockDatabase().staff.push({ user_id: result.userId, salary: input.salary });
    return null;
  }
  const response = await apiFetch("/staff", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...toEmployeeBody(input), password }),
  });
  if (response.ok) return null;
  return readEmployeeSaveErrors(response, EMPLOYEE_API_FIELDS);
}

// ---------- the admin's staff list and edit form ----------

// Admins and staff, admins first. Doctors have their own list. query: words in the name, email or phone.
export async function getStaffMembers(query = ""): Promise<StaffMember[]> {
  const members = isMockMode ? getMockStaffMembers() : (await fetchEveryPage<StaffMemberRead>("/staff")).map(toStaffMember);
  // The API doesn't search yet, so both filter here.
  return members.filter((member) => matchesWords(`${member.fullName} ${member.email} ${member.phone}`, query));
}

// Null for admins too: they have no staff row to edit (the API answers 404 for them).
export async function getStaffForEdit(staffId: number): Promise<StaffInput | null> {
  if (!isMockMode) {
    const response = await apiFetch(`/staff/${staffId}`);
    if (response.status === 404) return null;
    if (!response.ok) throw new Error((await readApiError(response)).message);
    const staff: StaffRead = await response.json();
    return {
      fullName: staff.full_name,
      nationalId: staff.nid,
      sex: staff.sex,
      dateOfBirth: staff.birth_date,
      phone: staff.phone,
      email: staff.email,
      salary: staff.salary,
    };
  }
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

// PUT /staff/{id}: every field but the password.
export async function updateStaff(staffId: number, input: StaffInput): Promise<StaffFieldErrors | null> {
  if (isMockMode) {
    const result = saveMockEmployee(staffId, "staff", input);
    if (result.errors) return result.errors;
    getMockDatabase().staff.find((row) => row.user_id === staffId)!.salary = input.salary;
    return null;
  }
  const response = await apiFetch(`/staff/${staffId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(toEmployeeBody(input)),
  });
  if (response.ok) return null;
  return readEmployeeSaveErrors(response, EMPLOYEE_API_FIELDS);
}

function toStaffMember(member: StaffMemberRead): StaffMember {
  return { id: member.id, role: member.role, fullName: member.full_name, email: member.email, phone: member.phone };
}

function getMockStaffMembers(): StaffMember[] {
  const database = getMockDatabase();
  return database.users.flatMap((user): StaffMember[] => {
    if (user.role !== "admin" && user.role !== "staff") return [];
    const account = database.auth_accounts.find((row) => row.user_id === user.id);
    return [{ id: user.id, role: user.role, fullName: user.full_name, email: account?.email ?? "", phone: user.phone }];
  });
}
