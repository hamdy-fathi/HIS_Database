import { io } from "next/cache";
import { notFound } from "next/navigation";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { addDays, getHospitalDate } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { MAX_BOOKING_DAYS_AHEAD } from "@/modules/appointments/api";
import { OwnOperationForm } from "@/modules/operations/components/OwnOperationForm";
import { getOpenDecisions } from "@/modules/patients/api";

type OwnOperationViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?decision=
};

// The signed-in patient chooses the date of an operation their doctor decided on: the one in the
// address, else the newest still open.
export async function OwnOperationView({ searchParams }: OwnOperationViewProps) {
  const [{ decision: chosenId }, decisions] = await Promise.all([searchParams, getOpenDecisions("me", "operation")]);
  const decision = decisions.find((candidate) => candidate.id === parseId(chosenId)) ?? decisions[0];
  const header = <PageHeader backLink={{ href: "/my-record", label: "Back to my record" }} title="Choose your operation date" />;

  if (!decision) {
    return (
      <>
        {header}
        <Notice icon="scalpel" className="animate-rise">
          You have no operation to book. When your doctor decides on one, you choose its date here.
        </Notice>
      </>
    );
  }
  if (decision.operationName === null) notFound(); // never for an operation

  await io(); // "now" belongs to this request, not to a prerender
  const today = getHospitalDate(new Date());
  return (
    <>
      {header}
      <OwnOperationForm
        order={{ decisionId: decision.id, doctorName: decision.doctorName, operationName: decision.operationName }}
        today={today}
        lastDay={addDays(today, MAX_BOOKING_DAYS_AHEAD)}
      />
    </>
  );
}
