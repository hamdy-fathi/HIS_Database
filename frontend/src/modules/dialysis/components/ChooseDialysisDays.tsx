import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import type { Decision } from "@/modules/appointments/types";
import { getOwnScheduleUrl } from "@/modules/dialysis/urls";
import { formatDoctorName } from "@/modules/doctors/types";

type ChooseDialysisDaysProps = {
  decision: Decision; // an open dialysis decision of the signed-in patient
};

// On the patient's own record: their doctor ordered dialysis, and its days are theirs to choose.
export function ChooseDialysisDays({ decision }: ChooseDialysisDaysProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-[4px] bg-highlight px-4 py-3.5">
      <p className="min-w-0 flex-[1_1_14rem]">
        <span className="font-semibold">{formatDoctorName({ fullName: decision.doctorName })} ordered dialysis</span>,{" "}
        {decision.sessionsPerWeek} sessions a week. Choose your days to book them.
      </p>
      <Link href={getOwnScheduleUrl(decision.id)} className={getButtonClasses()}>
        Choose your days
      </Link>
    </div>
  );
}
