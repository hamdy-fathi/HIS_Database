// One type per SQL table, with the same column names, types and allowed values as
// backend/database/schema.sql. Only what the API would never store differently in a demo is changed:
// auth_accounts keeps a plain made-up password instead of a hash.

export type UserRow = {
  id: number;
  role: "patient" | "doctor" | "staff" | "admin";
  full_name: string;
  nid: string;
  sex: "male" | "female";
  birth_date: string;
  phone: string;
  photo_key: string | null;
  created_at: string;
};

export type AuthAccountRow = { user_id: number; email: string; password: string; is_active: boolean };

export type PatientRow = {
  user_id: number;
  address: string | null;
  emergency_phone: string | null;
  blood_type: "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-" | null;
  registered_by_id: number | null;
};

export type DoctorRow = {
  user_id: number;
  specialty: string;
  bio: string | null;
  salary: string;
  is_manager: boolean;
  google_calendar_id: string | null;
};

export type StaffRow = { user_id: number; salary: string };

export type AppointmentRow = {
  id: number;
  patient_id: number;
  doctor_id: number;
  booked_by_id: number | null;
  follow_up_of_id: number | null;
  scheduled_at: string;
  ends_at: string;
  type: "consultation" | "follow_up";
  status: "booked" | "completed" | "cancelled";
  price_paid: string | null;
  notes: string | null;
  outcome: string | null; // set exactly when status is "completed"
  google_event_id: string | null;
  booked_at: string;
};

export type DayOfWeek = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";

export type DialysisMachineRow = {
  id: number;
  serial_number: string;
  model: string;
  station_number: number | null;
  status: "available" | "maintenance" | "retired";
};

export type DialysisScheduleRow = {
  id: number;
  patient_id: number;
  doctor_id: number;
  start_time: string;
  duration_minutes: number;
  start_date: string;
  end_date: string | null;
  is_active: boolean;
  created_at: string;
};

export type DialysisScheduleDayRow = { schedule_id: number; day_of_week: DayOfWeek };

export type DialysisSessionRow = {
  id: number;
  schedule_id: number | null;
  patient_id: number;
  doctor_id: number;
  machine_id: number | null;
  session_date: string;
  status: "scheduled" | "completed" | "missed" | "cancelled";
  started_at: string | null;
  ended_at: string | null;
  pre_weight_kg: string | null;
  post_weight_kg: string | null;
  pre_bp_systolic: number | null;
  pre_bp_diastolic: number | null;
  post_bp_systolic: number | null;
  post_bp_diastolic: number | null;
  fluid_removed_ml: number | null;
  notes: string | null;
};

export type OperationRow = {
  id: number;
  patient_id: number;
  operation_name: string;
  scheduled_at: string;
  status: "scheduled" | "completed" | "cancelled";
  outcome: string | null;
  notes: string | null;
};

export type OperationDoctorRow = { operation_id: number; doctor_id: number; team_role: string };

export type PatientFileRow = {
  id: number;
  patient_id: number;
  uploaded_by_id: number | null;
  file_path: string;
  file_kind: "scan" | "report" | "referral" | "other";
  original_filename: string;
  mime_type: string;
  uploaded_at: string;
};

export type ContactInquiryRow = {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  message: string;
  status: "new" | "in_progress" | "resolved";
  handled_by_id: number | null;
  created_at: string;
  // Not in the backend's schema yet: all three are set together, when someone answers.
  reply: string | null;
  replied_by_id: number | null;
  replied_at: string | null;
};

export type MockDatabase = {
  users: UserRow[];
  auth_accounts: AuthAccountRow[];
  patients: PatientRow[];
  doctors: DoctorRow[];
  staff: StaffRow[];
  appointments: AppointmentRow[];
  dialysis_machines: DialysisMachineRow[];
  dialysis_schedules: DialysisScheduleRow[];
  dialysis_schedule_days: DialysisScheduleDayRow[];
  dialysis_sessions: DialysisSessionRow[];
  operations: OperationRow[];
  operation_doctors: OperationDoctorRow[];
  patient_files: PatientFileRow[];
  contact_inquiries: ContactInquiryRow[];
  // Uploaded photos and documents by file path or photo key: what the API keeps on its disk.
  stored_files: Map<string, { bytes: Uint8Array<ArrayBuffer>; mimeType: string }>;
  sessions: Map<string, number>; // session cookie → user ID
};
