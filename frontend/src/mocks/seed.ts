import { addDays, getHospitalDate, toTimestamp } from "@/lib/dates";
import { createSamplePdf } from "@/mocks/sample-pdf";
import { seedDialysis } from "@/mocks/seed-dialysis";
import { seedPeople } from "@/mocks/seed-people";
import { seedAppointments, seedOperations } from "@/mocks/seed-visits";
import type { ContactInquiryRow, MockDatabase, PatientFileRow } from "@/mocks/tables";

const FILES: [patientId: number, kind: PatientFileRow["file_kind"], filename: string, daysAgo: number][] = [
  [1019, "referral", "Referral to vascular access surgery.pdf", 140],
  [1019, "scan", "Kidney ultrasound.pdf", 96],
  [1019, "report", "Monthly blood results.pdf", 12],
  [1003, "scan", "Fistula ultrasound.pdf", 150],
  [1003, "report", "Blood results.pdf", 21],
  [1018, "report", "Biopsy result.pdf", 40],
  [1006, "scan", "Chest X-ray after catheter.pdf", 88],
  [1002, "referral", "Referral from Tanta clinic.pdf", 63],
];

const INQUIRIES: [name: string, message: string, status: ContactInquiryRow["status"], hoursAgo: number, reply?: string][] = [
  ["Omar Fahmy", "My father starts dialysis next month. Can one of us stay with him during the session?", "new", 3],
  ["Reem Shawky", "Do you accept referrals from a private clinic, and which documents should I bring?", "new", 9],
  ["Hany Adly", "I am visiting from Aswan for ten days and need three dialysis sessions. Is that possible?", "new", 27],
  ["Dina Sherif", "I would like a copy of my mother's ultrasound report. She has given me permission in writing.", "in_progress", 50],
  ["Maged Sobhy", "What time does the Thursday clinic finish?", "in_progress", 74, "The Thursday clinic sees its last patient at 14:30 and closes at 15:00."],
  ["Noha Salem", "Is there a lift to the second floor? My uncle uses a wheelchair.", "resolved", 120, "Yes. The lift is to the left of the main entrance in Building B and opens beside our reception desk."],
  ["Ehab Zidan", "Please thank the treatment room team for their patience with my aunt.", "resolved", 190],
];

// Fresh made-up data, with every date counted from today so the demo never looks stale.
export function seedDatabase(now: Date): MockDatabase {
  const today = getHospitalDate(now);
  const people = seedPeople(today);
  const stored_files: MockDatabase["stored_files"] = new Map();

  const patient_files = FILES.map(([patientId, kind, filename, daysAgo], index): PatientFileRow => {
    const key = `sample-${index + 1}.pdf`;
    const patient = people.users.find((user) => user.id === patientId);
    stored_files.set(key, {
      bytes: createSamplePdf(filename.replace(".pdf", ""), `${patient?.full_name}, patient ID ${patientId}`),
      mimeType: "application/pdf",
    });
    return {
      id: index + 1,
      patient_id: patientId,
      uploaded_by_id: index % 2 === 0 ? 2 : 8,
      file_path: key,
      file_kind: kind,
      original_filename: filename,
      mime_type: "application/pdf",
      uploaded_at: toTimestamp(addDays(today, -daysAgo), "12:20"),
    };
  });

  return {
    ...people,
    appointments: seedAppointments(today, people.doctors),
    ...seedDialysis(today, now),
    ...seedOperations(today),
    patient_files,
    contact_inquiries: INQUIRIES.map(([fullName, message, status, hoursAgo, reply], index) => ({
      id: INQUIRIES.length - index,
      full_name: fullName,
      email: `${fullName.toLowerCase().replace(" ", ".")}@mail.example`,
      phone: index % 2 === 0 ? `+20 100 000 2${String(index).padStart(3, "0")}` : null,
      message,
      status,
      handled_by_id: status === "new" ? null : 7,
      created_at: new Date(now.getTime() - hoursAgo * 3_600_000).toISOString(),
      reply: reply ?? null,
      replied_by_id: reply ? 7 : null,
      replied_at: reply ? new Date(now.getTime() - (hoursAgo - 4) * 3_600_000).toISOString() : null,
    })),
    stored_files,
    sessions: new Map(),
  };
}
