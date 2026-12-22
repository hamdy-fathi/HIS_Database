import { DetailList } from "@/components/ui/DetailList";
import { formatDate, formatDuration } from "@/lib/dates";
import { getDayLabel } from "@/modules/dialysis/labels";
import type { DialysisSchedule } from "@/modules/dialysis/types";
import { formatDoctorName } from "@/modules/doctors/types";

type ScheduleDetailsProps = {
  schedule: DialysisSchedule;
};

export function ScheduleDetails({ schedule }: ScheduleDetailsProps) {
  return (
    <DetailList
      details={[
        { label: "Days", value: schedule.days.map(getDayLabel).join(", ") },
        { label: "Time", value: `${schedule.startTime}, for ${formatDuration(schedule.durationMinutes)}` },
        { label: "Doctor", value: formatDoctorName(schedule.doctor) },
        { label: "First day", value: formatDate(schedule.startDate) },
        { label: "Last day", value: schedule.endDate ? formatDate(schedule.endDate) : "No end planned" },
      ]}
    />
  );
}
