import { io } from "next/cache";
import { PageHeader } from "@/components/ui/PageHeader";
import { addDays, getHospitalDate } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { MAX_BOOKING_DAYS_AHEAD } from "@/modules/appointments/api";
import { BookingForm } from "@/modules/appointments/components/BookingForm";
import { getDoctors } from "@/modules/doctors/api";
import { getPatientById } from "@/modules/patients/api";
import { getPatientUrl } from "@/modules/patients/list-url";

type BookingViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?patient= &doctor=
};

// Reception books a consultation, filled in as far as the link that opened it allows: from a
// profile the patient is known, from a cancelled visit the doctor too.
export async function BookingView({ searchParams }: BookingViewProps) {
  const params = await searchParams;
  const patientId = parseId(params.patient);
  const [patient, doctors] = await Promise.all([patientId ? getPatientById(patientId) : null, getDoctors()]);
  await io(); // "now" belongs to this request, not to a prerender
  const today = getHospitalDate(new Date());

  const backLink = patient
    ? { href: getPatientUrl(patient.id), label: `Back to ${patient.fullName}` }
    : { href: "/appointments", label: "Back to appointments" };

  return (
    <>
      <PageHeader backLink={backLink} title="Book visit" />
      <BookingForm
        doctors={doctors}
        patient={patient && { id: patient.id, fullName: patient.fullName }}
        doctorId={parseId(params.doctor)}
        today={today}
        lastDay={addDays(today, MAX_BOOKING_DAYS_AHEAD)}
        cancelHref={backLink.href}
      />
    </>
  );
}
