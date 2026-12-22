import { isMockMode } from "@/mocks/mode";
import type { User, UserRole } from "@/modules/auth/types";

// Who may do what, in one place. Pages and Server Actions call requireAccess() with one of these;
// buttons and signs ask can() with the same one, so a link never leads to a closed door.
// Roles match the API's (backend/app/api/deps.py and the route files).
// api: the real backend serves it (`npm run dev`). mock: the made-up data serves it (`npm run mock`).
// A screen shows only where its data comes from: on the real API, nothing runs on made-up data.
// apiRoles: the roles the real API allows when they differ from the mock's (dialysis, operations).
const PERMISSIONS = {
  viewPatients: { roles: ["admin", "doctor", "staff"], api: true, mock: true },
  editPatients: { roles: ["admin", "doctor", "staff"], api: true, mock: true },
  deletePatients: { roles: ["admin", "doctor", "staff"], api: true, mock: true },
  createPatientLogin: { roles: ["admin", "staff"], api: true, mock: true }, // the patient at the desk (no phone code)
  viewOwnRecord: { roles: ["patient"], api: true, mock: true },
  editOwnRecord: { roles: ["patient"], api: true, mock: true }, // their phone, address, emergency phone and photo
  bookOwnVisit: { roles: ["patient"], api: true, mock: true }, // a consultation, in a free time only

  viewAppointments: { roles: ["admin", "doctor", "staff"], api: true, mock: true }, // a doctor: their own
  bookAppointments: { roles: ["admin", "staff"], api: true, mock: true }, // doctors book follow-ups
  changeAppointments: { roles: ["admin", "doctor", "staff"], api: true, mock: true }, // reschedule, cancel
  completeAppointments: { roles: ["admin", "doctor"], api: true, mock: true }, // complete, follow-up: a doctor's own visits, the admin's any
  decideTreatment: { roles: ["admin", "doctor"], api: true, mock: false }, // a dialysis or operation decision

  // The API: the ward's doctors and nurses (staff) and the admin see and record sessions; reception
  // and the admin make a schedule from a doctor's decision; the doctor (their own), staff or the admin end one.
  viewDialysis: { roles: ["admin", "doctor", "staff"], api: true, mock: true },
  viewSchedules: { roles: ["admin", "doctor", "staff"], api: true, mock: true },
  planDialysis: { roles: ["admin", "doctor"], apiRoles: ["admin", "staff"], api: true, mock: true },
  planOwnDialysis: { roles: ["patient"], api: true, mock: false }, // the days of their doctor's dialysis decision
  endSchedules: { roles: ["admin", "doctor"], apiRoles: ["admin", "doctor", "staff"], api: true, mock: true },
  recordSessions: { roles: ["admin", "doctor", "staff"], api: true, mock: true },

  // The API: reception and the admin book one from a doctor's decision and move its time (the patient
  // books their own); a doctor
  // of its team and the admin change the team and record the outcome; they and reception rename it.
  // Its edit page shows a form for each (operations/changes.ts).
  viewOperations: { roles: ["admin", "doctor", "staff"], api: true, mock: true }, // the list
  viewOperation: { roles: ["admin", "doctor", "staff"], api: true, mock: true }, // one operation's page
  planOperations: { roles: ["admin", "doctor"], apiRoles: ["admin", "staff"], api: true, mock: true },
  planOwnOperation: { roles: ["patient"], api: true, mock: false }, // the date of their doctor's operation decision
  editOperations: { roles: ["admin", "doctor"], apiRoles: ["admin", "doctor", "staff"], api: true, mock: true },

  uploadPatientFiles: { roles: ["admin", "doctor", "staff"], api: true, mock: true },
  deletePatientFiles: { roles: ["admin", "doctor", "staff"], api: true, mock: true },

  viewDoctors: { roles: ["admin", "doctor", "staff", "patient"], api: true, mock: true },
  editOwnDoctorProfile: { roles: ["doctor"], api: true, mock: false }, // /doctors/me: phone, bio, photo, hours, calendar
  manageAccounts: { roles: ["admin"], api: true, mock: true }, // add / edit doctors, add staff
  manageDoctorSchedules: { roles: ["admin"], api: true, mock: false }, // a doctor's weekly hours and calendar
  viewStaffList: { roles: ["admin"], api: true, mock: true }, // the list and the edit form
  handleInquiries: { roles: ["admin", "staff"], api: true, mock: true },
  viewDashboard: { roles: ["admin"], api: true, mock: true },
} satisfies Record<string, { roles: UserRole[]; apiRoles?: UserRole[]; api: boolean; mock: boolean }>;

export type Permission = keyof typeof PERMISSIONS;

export function isAllowed(role: UserRole, permission: Permission): boolean {
  const entry: { roles: UserRole[]; apiRoles?: UserRole[] } = PERMISSIONS[permission];
  const roles = !isMockMode && entry.apiRoles ? entry.apiRoles : entry.roles;
  return roles.includes(role);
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
