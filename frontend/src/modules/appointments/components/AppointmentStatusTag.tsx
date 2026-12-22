import { StatusTag } from "@/components/ui/StatusTag";
import { STATUS_LABELS, STATUS_TONES } from "@/modules/appointments/labels";
import type { Appointment } from "@/modules/appointments/types";

type AppointmentStatusTagProps = {
  appointment: Pick<Appointment, "status" | "isOverdue">;
};

// Booked, Completed or Cancelled; a past visit nobody closed asks for its outcome.
export function AppointmentStatusTag({ appointment }: AppointmentStatusTagProps) {
  if (appointment.isOverdue) return <StatusTag tone="attention">Needs outcome</StatusTag>;
  return <StatusTag tone={STATUS_TONES[appointment.status]}>{STATUS_LABELS[appointment.status]}</StatusTag>;
}
