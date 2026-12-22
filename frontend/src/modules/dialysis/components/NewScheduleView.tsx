import { PageHeader } from "@/components/ui/PageHeader";
import { addDays, getHospitalDate, getWeekdayName } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { isMockMode } from "@/mocks/mode";
import { MAX_BOOKING_DAYS_AHEAD } from "@/modules/appointments/api";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { DecisionScheduleForm } from "@/modules/dialysis/components/DecisionScheduleForm";
import { ScheduleForm } from "@/modules/dialysis/components/ScheduleForm";
import type { DayOfWeek } from "@/modules/dialysis/types";
import { getDoctors } from "@/modules/doctors/api";
import { getPatientById } from "@/modules/patients/api";
import { getPatientUrl } from "@/modules/patients/list-url";

type NewScheduleViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?patient= &decision= (the API)
};

// Dialysis units run two patterns, so the form starts on the one that includes today.
const SECOND_PATTERN: DayOfWeek[] = ["sunday", "tuesday", "thursday"];
const FIRST_PATTERN: DayOfWeek[] = ["saturday", "monday", "wednesday"];

// Mock mode types the whole schedule in; the API makes it from a doctor's dialysis decision.
export async function NewScheduleView({ searchParams }: NewScheduleViewProps) {
  const params = await searchParams;
  const patientId = parseId(params.patient);
  const [user, patient, doctors] = await Promise.all([
    getCurrentUser(),
    patientId ? getPatientById(patientId) : null,
    isMockMode ? getDoctors() : [],
  ]);
  const today = getHospitalDate(new Date());
  const weekday = getWeekdayName(today).toLowerCase() as DayOfWeek;
  const defaultDays = SECOND_PATTERN.includes(weekday) ? SECOND_PATTERN : FIRST_PATTERN;
  const backLink = patient
    ? { href: getPatientUrl(patient.id), label: `Back to ${patient.fullName}` }
    : can(user, "viewDialysis")
      ? { href: "/dialysis", label: "Back to dialysis" }
      : { href: "/patients", label: "Back to patients" }; // the API's admin has no dialysis page
  const chosen = patient && { id: patient.id, fullName: patient.fullName };

  return (
    <>
      <PageHeader backLink={backLink} title="Create dialysis schedule" />
      {isMockMode ? (
        <ScheduleForm
          doctors={doctors}
          patient={chosen}
          doctorId={user?.role === "doctor" ? user.id : null}
          today={today}
          defaultDays={defaultDays}
          cancelHref={backLink.href}
        />
      ) : (
        <DecisionScheduleForm
          patient={chosen}
          decisionId={parseId(params.decision)}
          today={today}
          lastDay={addDays(today, MAX_BOOKING_DAYS_AHEAD)}
          defaultDays={defaultDays}
          cancelHref={backLink.href}
        />
      )}
    </>
  );
}
