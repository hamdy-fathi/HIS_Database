import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { formatDuration } from "@/lib/dates";
import { formatDays } from "@/modules/dialysis/labels";
import type { DialysisSchedule } from "@/modules/dialysis/types";
import { getScheduleUrl } from "@/modules/dialysis/urls";
import { formatDoctorName } from "@/modules/doctors/types";

type PatientScheduleSummaryProps = {
  schedule: DialysisSchedule;
  isLinked?: boolean; // staff can open the schedule
};

// The dialysis schedule a patient is on, in two lines, for their board.
export function PatientScheduleSummary({ schedule, isLinked = false }: PatientScheduleSummaryProps) {
  const days = `Dialysis ${formatDays(schedule.days)}`;
  return (
    <div className="flex items-start gap-3 border-t-2 border-field-line pt-5">
      <Icon name="drop" className={isLinked ? "mt-1.5 size-6" : "mt-0.5 size-6"} />
      <div className="leading-snug">
        <p className="font-semibold">
          {isLinked ? (
            <Link href={getScheduleUrl(schedule.id)} className="inline-block py-1 text-ink underline decoration-field-line hover:decoration-ink">
              {days}
            </Link>
          ) : (
            days
          )}
        </p>
        <p className="text-base text-muted">
          {schedule.startTime}, {formatDuration(schedule.durationMinutes)}, {formatDoctorName(schedule.doctor)}
        </p>
      </div>
    </div>
  );
}
