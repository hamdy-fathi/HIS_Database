import { notFound } from "next/navigation";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatDateTime, getHospitalDate } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { getAppointmentById, getFreeTimes } from "@/modules/appointments/api";
import { BookingForm } from "@/modules/appointments/components/BookingForm";
import { getAppointmentUrl } from "@/modules/appointments/list-url";
import { getCurrentUser } from "@/modules/auth/api";
import { getDoctors } from "@/modules/doctors/api";
import { formatDoctorName } from "@/modules/doctors/types";
import { getPatientById } from "@/modules/patients/api";
import { getPatientUrl } from "@/modules/patients/list-url";

type BookingViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?patient= &doctor= &followUpOf=
};

// The booking screen, filled in as far as the link that opened it allows: from a profile the patient
// is known, from a completed visit the patient and doctor are too.
export async function BookingView({ searchParams }: BookingViewProps) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const originalId = parseId(params.followUpOf);
  const original = originalId ? await getAppointmentById(originalId) : null;
  if (originalId && original?.status !== "completed") notFound(); // only a completed visit has a follow-up

  const patientId = parseId(params.patient);
  const [patient, doctors] = await Promise.all([
    original ? original.patient : patientId ? getPatientById(patientId) : null,
    getDoctors(),
  ]);
  const doctorId = original?.doctor.id ?? parseId(params.doctor) ?? (user?.role === "doctor" ? user.id : null);

  const backLink = original
    ? { href: getAppointmentUrl(original.id), label: "Back to the visit" }
    : patient
      ? { href: getPatientUrl(patient.id), label: `Back to ${patient.fullName}` }
      : { href: "/appointments", label: "Back to appointments" };

  return (
    <>
      <PageHeader backLink={backLink} title={original ? "Book follow-up" : "Book visit"} />
      {original && (
        <Notice icon="calendar" className="mb-6">
          Follows the visit with {formatDoctorName(original.doctor)} on {formatDateTime(original.scheduledAt)}.
          <span className="mt-1 block text-muted">Outcome: {original.outcome}</span>
        </Notice>
      )}
      <BookingForm
        doctors={doctors}
        freeTimes={await getFreeTimes(doctors)}
        patient={patient && { id: patient.id, fullName: patient.fullName, sex: patient.sex, photoUrl: patient.photoUrl }}
        doctorId={doctorId}
        followUpOfId={original?.id ?? null}
        today={getHospitalDate(new Date())}
        cancelHref={backLink.href}
      />
    </>
  );
}
