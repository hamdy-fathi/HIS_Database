import { findUser, getMockDatabase, getMockFileUrl } from "@/mocks/database";
import { saveMockEmployee, type EmployeeErrors } from "@/mocks/employees";
import { saveMockPhoto } from "@/mocks/patients";
import type { Doctor, DoctorInput } from "@/modules/doctors/types";

export type DoctorSaveResult = { doctorId: number; errors: null } | { doctorId: null; errors: EmployeeErrors };

// The public version of every doctor, the head of the department first. Phase 2: GET /doctors.
export async function getDoctors(): Promise<Doctor[]> {
  return getMockDatabase()
    .doctors.map((row) => {
      const user = findUser(row.user_id);
      return {
        id: user.id,
        fullName: user.full_name,
        sex: user.sex,
        specialty: row.specialty,
        bio: row.bio,
        isManager: row.is_manager,
        photoUrl: getMockFileUrl(user.photo_key),
      };
    })
    .sort((first, second) => Number(second.isManager) - Number(first.isManager) || first.fullName.localeCompare(second.fullName));
}

// Phase 2: GET /doctors/{id}.
export async function getDoctorById(doctorId: number): Promise<Doctor | null> {
  return (await getDoctors()).find((doctor) => doctor.id === doctorId) ?? null;
}

// The Google calendar a doctor's visits go to, or null when none is linked. For staff screens only.
// Phase 2: GET /doctors/{id}/calendar.
export async function getDoctorCalendarId(doctorId: number): Promise<string | null> {
  return getMockDatabase().doctors.find((row) => row.user_id === doctorId)?.google_calendar_id ?? null;
}

// Everything the admin's edit form shows, salary included. Call it only behind
// requireAccess("manageAccounts"). Phase 2: GET /doctors/{id}/account.
export async function getDoctorForEdit(doctorId: number): Promise<DoctorInput | null> {
  const database = getMockDatabase();
  const doctor = database.doctors.find((row) => row.user_id === doctorId);
  const account = database.auth_accounts.find((row) => row.user_id === doctorId);
  if (!doctor || !account) return null;
  const user = findUser(doctorId);
  return {
    fullName: user.full_name,
    nationalId: user.nid,
    sex: user.sex,
    dateOfBirth: user.birth_date,
    phone: user.phone,
    email: account.email,
    salary: doctor.salary,
    specialty: doctor.specialty,
    bio: doctor.bio,
    googleCalendarId: doctor.google_calendar_id,
  };
}

// Phase 2: POST /doctors (it exists; it still needs google_calendar_id).
export async function createDoctor(input: DoctorInput, password: string): Promise<DoctorSaveResult> {
  const result = saveMockEmployee(null, "doctor", input, password);
  if (result.errors) return { doctorId: null, errors: result.errors };
  getMockDatabase().doctors.push({
    user_id: result.userId,
    specialty: input.specialty,
    bio: input.bio,
    salary: input.salary,
    is_manager: false,
    google_calendar_id: input.googleCalendarId,
  });
  return { doctorId: result.userId, errors: null };
}

// Phase 2: PUT /doctors/{id}.
export async function updateDoctor(doctorId: number, input: DoctorInput): Promise<DoctorSaveResult> {
  const result = saveMockEmployee(doctorId, "doctor", input);
  if (result.errors) return { doctorId: null, errors: result.errors };
  Object.assign(getMockDatabase().doctors.find((row) => row.user_id === doctorId)!, {
    specialty: input.specialty,
    bio: input.bio,
    salary: input.salary,
    google_calendar_id: input.googleCalendarId,
  });
  return { doctorId, errors: null };
}

// Phase 2: PUT /doctors/{id}/photo.
export async function uploadDoctorPhoto(doctorId: number, photo: File): Promise<void> {
  await saveMockPhoto(doctorId, photo);
}
