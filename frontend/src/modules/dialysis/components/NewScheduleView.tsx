import { PageHeader } from "@/components/ui/PageHeader";
import { getHospitalDate, getWeekdayName } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { getCurrentUser } from "@/modules/auth/api";
import { ScheduleForm } from "@/modules/dialysis/components/ScheduleForm";
import type { DayOfWeek } from "@/modules/dialysis/types";
import { getDoctors } from "@/modules/doctors/api";
import { getPatientById } from "@/modules/patients/api";
import { getPatientUrl } from "@/modules/patients/list-url";

type NewScheduleViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?patient=
};

// Dialysis units run two patterns, so the form starts on the one that includes today.
const SECOND_PATTERN: DayOfWeek[] = ["sunday", "tuesday", "thursday"];
const FIRST_PATTERN: DayOfWeek[] = ["saturday", "monday", "wednesday"];

export async function NewScheduleView({ searchParams }: NewScheduleViewProps) {
  const patientId = parseId((await searchParams).patient);
  const [user, patient, doctors] = await Promise.all([
    getCurrentUser(),
    patientId ? getPatientById(patientId) : null,
    getDoctors(),
  ]);
  const today = getHospitalDate(new Date());
  const weekday = getWeekdayName(today).toLowerCase() as DayOfWeek;
  const backLink = patient
    ? { href: getPatientUrl(patient.id), label: `Back to ${patient.fullName}` }
    : { href: "/dialysis", label: "Back to dialysis" };

  return (
    <>
      <PageHeader backLink={backLink} title="Create dialysis schedule" />
      <ScheduleForm
        doctors={doctors}
        patient={patient && { id: patient.id, fullName: patient.fullName, sex: patient.sex, photoUrl: patient.photoUrl }}
        doctorId={user?.role === "doctor" ? user.id : null}
        today={today}
        defaultDays={SECOND_PATTERN.includes(weekday) ? SECOND_PATTERN : FIRST_PATTERN}
        cancelHref={backLink.href}
      />
    </>
  );
}
