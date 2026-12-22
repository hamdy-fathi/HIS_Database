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
  createPatientLogin: { roles: ["admin", "staff"], api: false, mock: true }, // the API: the patient claims it
  viewOwnRecord: { roles: ["patient"], api: true, mock: true },
  bookOwnVisit: { roles: ["patient"], api: true, mock: true }, // a consultation, in a free time only

  viewAppointments: { roles: ["admin", "doctor", "staff"], api: true, mock: true }, // a doctor: their own
  bookAppointments: { roles: ["admin", "staff"], api: true, mock: true }, // doctors book follow-ups
  changeAppointments: { roles: ["admin", "doctor", "staff"], api: true, mock: true }, // reschedule, cancel
  completeAppointments: { roles: ["doctor"], api: true, mock: true }, // complete, follow-up: own visits
  decideTreatment: { roles: ["doctor"], api: true, mock: false }, // a dialysis or operation decision

  // The API: the ward's doctors and nurses (staff) see and record sessions, not the admin; reception
  // and the admin make a schedule from a doctor's decision; the doctor (their own) or staff end one.
  viewDialysis: { roles: ["admin", "doctor", "staff"], apiRoles: ["doctor", "staff"], api: true, mock: true },
  viewSchedules: { roles: ["admin", "doctor", "staff"], api: false, mock: true }, // the API has no list or GET of schedules
  planDialysis: { roles: ["admin", "doctor"], apiRoles: ["admin", "staff"], api: true, mock: true },
  endSchedules: { roles: ["admin", "doctor"], apiRoles: ["doctor", "staff"], api: true, mock: true },
  recordSessions: { roles: ["admin", "doctor", "staff"], apiRoles: ["doctor", "staff"], api: true, mock: true },

  // The API has no list of operations: an operation's page reads it from its patient's operations
  // (its URL carries ?patient=). Reception and the admin book one from a doctor's decision and move
  // its time; a doctor of its team adds doctors and records the outcome. Editing the name and
  // removing doctors stay mock only (the edit page shows the API's own forms there).
  viewOperations: { roles: ["admin", "doctor", "staff"], api: false, mock: true }, // the list
  viewOperation: { roles: ["admin", "doctor", "staff"], api: true, mock: true }, // one operation's page
  planOperations: { roles: ["admin", "doctor"], apiRoles: ["admin", "staff"], api: true, mock: true },
  editOperations: { roles: ["admin", "doctor"], apiRoles: ["admin", "doctor", "staff"], api: true, mock: true },

  uploadPatientFiles: { roles: ["admin", "doctor", "staff"], api: true, mock: true },
  deletePatientFiles: { roles: ["admin", "doctor", "staff"], api: false, mock: true }, // the API keeps every file

  viewDoctors: { roles: ["admin", "doctor", "staff", "patient"], api: true, mock: true },
  editOwnDoctorProfile: { roles: ["doctor"], api: true, mock: false }, // /doctors/me: phone, bio, photo, hours, calendar
  manageAccounts: { roles: ["admin"], api: true, mock: true }, // add / edit doctors, add staff
  manageDoctorSchedules: { roles: ["admin"], api: true, mock: false }, // a doctor's weekly hours and calendar
  viewStaffList: { roles: ["admin"], api: false, mock: true }, // the API can add staff, not list or edit them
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
