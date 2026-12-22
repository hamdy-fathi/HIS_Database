import type { IconName } from "@/components/ui/Icon";
import type { StatusTone } from "@/components/ui/StatusTag";
import type { AppointmentStatus, AppointmentType, CalendarSync } from "@/modules/appointments/types";

export const TYPE_LABELS: Record<AppointmentType, string> = { consultation: "Consultation", follow_up: "Follow-up" };

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  booked: "Booked",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const STATUS_TONES: Record<AppointmentStatus, StatusTone> = {
  booked: "waiting",
  completed: "done",
  cancelled: "stopped",
};

// The sync is simulated: nothing is sent to Google yet, and the words say so wherever they appear
// (see CalendarSyncNote). When the backend really syncs, the note goes and these stay.
export const SYNC_LABELS: Record<CalendarSync, { label: string; icon: IconName }> = {
  created: { label: "Event created", icon: "cloudCheck" },
  waiting: { label: "Event waiting", icon: "cloud" },
  removed: { label: "Event removed", icon: "cloudOff" },
  not_linked: { label: "No calendar linked", icon: "cloudOff" },
};
