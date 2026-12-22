import { io } from "next/cache";
import { notFound } from "next/navigation";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { addDays, getHospitalDate } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { MAX_BOOKING_DAYS_AHEAD } from "@/modules/appointments/api";
import { OwnScheduleForm } from "@/modules/dialysis/components/OwnScheduleForm";
import { getUsualDays } from "@/modules/dialysis/validation";
import { getOpenDecisions } from "@/modules/patients/api";

type OwnScheduleViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?decision=
};

// The signed-in patient chooses the days of a dialysis their doctor ordered: the one in the address,
// else the newest still open.
export async function OwnScheduleView({ searchParams }: OwnScheduleViewProps) {
  const [{ decision: chosenId }, decisions] = await Promise.all([searchParams, getOpenDecisions("me", "dialysis")]);
  const decision = decisions.find((candidate) => candidate.id === parseId(chosenId)) ?? decisions[0];
  const header = <PageHeader backLink={{ href: "/my-record", label: "Back to my record" }} title="Choose your dialysis days" />;

  if (!decision) {
    return (
      <>
        {header}
        <Notice icon="drop" className="animate-rise">
          You have no dialysis to book. When your doctor orders dialysis, you choose its days here.
        </Notice>
      </>
    );
  }
  const { sessionsPerWeek, durationMinutes, endDate } = decision;
  if (sessionsPerWeek === null || durationMinutes === null || endDate === null) notFound(); // never for dialysis

  await io(); // "now" belongs to this request, not to a prerender
  const today = getHospitalDate(new Date());
  const yearAhead = addDays(today, MAX_BOOKING_DAYS_AHEAD);
  return (
    <>
      {header}
      <OwnScheduleForm
        order={{ decisionId: decision.id, doctorName: decision.doctorName, sessionsPerWeek, durationMinutes, endDate }}
        today={today}
        lastDay={endDate < yearAhead ? endDate : yearAhead}
        defaultDays={getUsualDays(today).slice(0, sessionsPerWeek)}
      />
    </>
  );
}
