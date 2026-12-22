import type { StatusTone } from "@/components/ui/StatusTag";
import type { AppointmentStatus, AppointmentType, DecisionType } from "@/modules/appointments/types";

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

export const DECISION_TYPE_LABELS: Record<DecisionType, string> = { dialysis: "Dialysis", operation: "Operation" };
