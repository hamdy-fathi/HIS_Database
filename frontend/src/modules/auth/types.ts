export type UserRole = "admin" | "doctor" | "staff" | "patient";

// The signed-in user, from POST /auth/login and GET /auth/me.
export type User = {
  id: number;
  role: UserRole;
  fullName: string;
  email: string;
};

// How each role is named on screen.
export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Admin",
  doctor: "Doctor",
  staff: "Reception",
  patient: "Patient",
};
