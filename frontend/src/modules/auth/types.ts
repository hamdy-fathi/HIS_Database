export type StaffRole = "admin" | "doctor" | "staff";

// The signed-in user, from POST /auth/login and GET /auth/me.
export type Staff = {
  id: number;
  role: StaffRole;
  fullName: string;
  email: string;
};
