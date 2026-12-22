import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import type { Decision } from "@/modules/appointments/types";
import { getOwnScheduleUrl } from "@/modules/dialysis/urls";
import { formatDoctorName } from "@/modules/doctors/types";
import { getOwnOperationUrl } from "@/modules/operations/urls";

type BookTreatmentPromptProps = {
  decision: Decision; // an open decision of the signed-in patient: nothing is booked from it yet
};

// On the patient's own record: their doctor decided on dialysis or an operation, and when it takes
// place is theirs to choose. Booking it is how the patient accepts it.
export function BookTreatmentPrompt({ decision }: BookTreatmentPromptProps) {
  const doctor = formatDoctorName({ fullName: decision.doctorName });
  const isDialysis = decision.type === "dialysis";

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-[4px] bg-highlight px-4 py-3.5">
      <p className="min-w-0 flex-[1_1_14rem]">
        {isDialysis ? (
          <>
            <span className="font-semibold">{doctor} ordered dialysis</span>, {decision.sessionsPerWeek} sessions a week.
            Choose your days to book them.
          </>
        ) : (
          <>
            <span className="font-semibold">{doctor} decided on an operation</span>: {decision.operationName}. Choose its
            date to book it.
          </>
        )}
      </p>
      <Link href={isDialysis ? getOwnScheduleUrl(decision.id) : getOwnOperationUrl(decision.id)} className={getButtonClasses()}>
        {isDialysis ? "Choose your days" : "Choose the date"}
      </Link>
    </div>
  );
}
