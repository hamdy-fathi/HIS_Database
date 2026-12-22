import { isMockMode } from "@/mocks/mode";
import type { User, UserRole } from "@/modules/auth/types";

// Who may do what, in one place. Pages and Server Actions call requireAccess() with one of these;
// buttons and signs ask can() with the same one, so a link never leads to a closed door.
// hasApi: the backend serves it. The others work only in mock mode; set it to true
// when a module's api.ts calls its real endpoints.
const PERMISSIONS = {
  viewPatients: { roles: ["admin", "doctor", "staff"], hasApi: true },
  editPatients: { roles: ["admin", "doctor", "staff"], hasApi: true },
  deletePatients: { roles: ["admin", "doctor", "staff"], hasApi: true },
  createPatientLogin: { roles: ["admin", "staff"], hasApi: false },
  viewOwnRecord: { roles: ["patient"], hasApi: false },
  bookOwnVisit: { roles: ["patient"], hasApi: false }, // a consultation, in a free time only

  viewAppointments: { roles: ["admin", "doctor", "staff"], hasApi: false },
  bookAppointments: { roles: ["admin", "doctor", "staff"], hasApi: false },
  completeAppointments: { roles: ["doctor"], hasApi: false }, // and only their own visits

  viewDialysis: { roles: ["admin", "doctor", "staff"], hasApi: false },
  planDialysis: { roles: ["admin", "doctor"], hasApi: false },
  recordSessions: { roles: ["admin", "doctor", "staff"], hasApi: false },

  viewOperations: { roles: ["admin", "doctor", "staff"], hasApi: false },
  editOperations: { roles: ["admin", "doctor"], hasApi: false },

  editPatientFiles: { roles: ["admin", "doctor", "staff"], hasApi: false },

  viewDoctors: { roles: ["admin", "doctor", "staff", "patient"], hasApi: false },
  manageAccounts: { roles: ["admin"], hasApi: false },
  handleInquiries: { roles: ["admin", "staff"], hasApi: false },
  viewDashboard: { roles: ["admin"], hasApi: false },
} satisfies Record<string, { roles: UserRole[]; hasApi: boolean }>;

export type Permission = keyof typeof PERMISSIONS;

export function isAllowed(role: UserRole, permission: Permission): boolean {
  return (PERMISSIONS[permission].roles as UserRole[]).includes(role);
}

// False while the backend has no endpoint for it and the app runs on the real API.
export function isAvailable(permission: Permission): boolean {
  return isMockMode || PERMISSIONS[permission].hasApi;
}

export function can(user: User | null, permission: Permission): boolean {
  return user !== null && isAllowed(user.role, permission) && isAvailable(permission);
}

// The first screen after signing in.
export function getHomePath(user: User): string {
  if (can(user, "viewDashboard")) return "/dashboard";
  if (can(user, "viewOwnRecord")) return "/my-record";
  if (can(user, "completeAppointments")) return "/appointments";
  return "/patients";
}
