import { isMockMode } from "@/mocks/mode";
import type { User, UserRole } from "@/modules/auth/types";

// Who may do what, in one place. Pages and Server Actions call requireAccess() with one of these;
// buttons and signs ask can() with the same one, so a link never leads to a closed door.
// Roles match the API's (backend/app/api/deps.py and the route files).
// api: the real backend serves it (`npm run dev`). mock: the made-up data serves it (`npm run mock`).
// A screen shows only where its data comes from: on the real API, nothing runs on made-up data.
const PERMISSIONS = {
  viewPatients: { roles: ["admin", "doctor", "staff"], api: true, mock: true },
  editPatients: { roles: ["admin", "doctor", "staff"], api: true, mock: true },
  deletePatients: { roles: ["admin", "doctor", "staff"], api: true, mock: true },
  createPatientLogin: { roles: ["admin", "staff"], api: false, mock: true }, // the API: the patient claims it
  viewOwnRecord: { roles: ["patient"], api: true, mock: true },
  bookOwnVisit: { roles: ["patient"], api: true, mock: true }, // a consultation, in a free time only

  viewAppointments: { roles: ["admin", "doctor", "staff"], api: true, mock: true }, // a doctor: their own
  bookAppointments: { roles: ["admin", "staff"], api: true, mock: true }, // doctors book follow-ups
  changeAppointments: { roles: ["admin", "doctor", "staff"], api: true, mock: true }, // reschedule, cancel
  completeAppointments: { roles: ["doctor"], api: true, mock: true }, // complete, follow-up: own visits
  decideTreatment: { roles: ["doctor"], api: true, mock: false }, // a dialysis or operation decision

  viewDialysis: { roles: ["admin", "doctor", "staff"], api: false, mock: true },
  planDialysis: { roles: ["admin", "doctor"], api: false, mock: true },
  recordSessions: { roles: ["admin", "doctor", "staff"], api: false, mock: true },

  viewOperations: { roles: ["admin", "doctor", "staff"], api: false, mock: true },
  editOperations: { roles: ["admin", "doctor"], api: false, mock: true },

  editPatientFiles: { roles: ["admin", "doctor", "staff"], api: false, mock: true },

  viewDoctors: { roles: ["admin", "doctor", "staff", "patient"], api: true, mock: true },
  editOwnDoctorProfile: { roles: ["doctor"], api: true, mock: false }, // /doctors/me: phone, bio, photo, hours, calendar
  manageAccounts: { roles: ["admin"], api: true, mock: true }, // add / edit doctors, add staff
  manageDoctorSchedules: { roles: ["admin"], api: true, mock: false }, // a doctor's weekly hours and calendar
  viewStaffList: { roles: ["admin"], api: false, mock: true }, // the API can add staff, not list or edit them
  handleInquiries: { roles: ["admin", "staff"], api: true, mock: true },
  viewDashboard: { roles: ["admin"], api: true, mock: true },
} satisfies Record<string, { roles: UserRole[]; api: boolean; mock: boolean }>;

export type Permission = keyof typeof PERMISSIONS;

export function isAllowed(role: UserRole, permission: Permission): boolean {
  return (PERMISSIONS[permission].roles as UserRole[]).includes(role);
}

// Whether this server has the data for it: the real API, or the made-up data in mock mode.
export function isAvailable(permission: Permission): boolean {
  return isMockMode ? PERMISSIONS[permission].mock : PERMISSIONS[permission].api;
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
