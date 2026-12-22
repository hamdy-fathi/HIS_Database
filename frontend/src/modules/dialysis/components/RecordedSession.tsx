import { DetailGrid } from "@/components/ui/DetailGrid";
import { getHospitalTime } from "@/lib/dates";
import type { DialysisSession } from "@/modules/dialysis/types";

type RecordedSessionProps = {
  session: DialysisSession;
};

// What was recorded, read only: the API can't change a completed, missed or cancelled session.
export function RecordedSession({ session }: RecordedSessionProps) {
  if (session.status !== "completed" || !session.startedAt || !session.endedAt) {
    return <p className="animate-rise text-muted">Nothing more can be recorded for this session.</p>;
  }
  return (
    <DetailGrid
      className="animate-rise"
      details={[
        { label: "Took place", value: `${getHospitalTime(session.startedAt)} to ${getHospitalTime(session.endedAt)}` },
        { label: "Weight", value: `${session.preWeightKg} to ${session.postWeightKg} kg` },
        {
          label: "Blood pressure",
          value: `${session.preBpSystolic}/${session.preBpDiastolic} to ${session.postBpSystolic}/${session.postBpDiastolic}`,
        },
        {
          label: "Fluid removed",
          value: session.fluidRemovedMl === null ? null : `${session.fluidRemovedMl.toLocaleString("en-GB")} ml`,
        },
        { label: "Notes", value: session.notes },
      ]}
    />
  );
}
