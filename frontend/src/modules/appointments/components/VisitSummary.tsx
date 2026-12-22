import { formatDateTime } from "@/lib/dates";
import { TYPE_LABELS } from "@/modules/appointments/labels";
import type { Appointment } from "@/modules/appointments/types";
import { formatDoctorName } from "@/modules/doctors/types";
import { PatientIdentity } from "@/modules/patients/components/PatientIdentity";

type VisitSummaryProps = {
  appointment: Appointment;
  title: string; // e.g. "Now booked for"
};

// The visit a form is about, beside the form: who, with whom and when.
export function VisitSummary({ appointment, title }: VisitSummaryProps) {
  return (
    <section aria-labelledby="visit-summary-title" className="flex flex-col gap-4 rounded-[4px] bg-zebra px-5 py-5">
      {appointment.patient ? (
        <PatientIdentity patient={appointment.patient} detail={formatDoctorName(appointment.doctor)} />
      ) : (
        <p className="font-display text-2xl font-bold">Deleted patient record</p>
      )}
      <div>
        <h2 id="visit-summary-title" className="text-base text-muted">
          {title}
        </h2>
        <p className="font-semibold">{formatDateTime(appointment.scheduledAt)}</p>
        <p>
          {TYPE_LABELS[appointment.type]} with {formatDoctorName(appointment.doctor)}
        </p>
      </div>
      {appointment.outcome && (
        <p className="border-t-2 border-field-line pt-4">
          <span className="block text-base text-muted">Outcome</span>
          {appointment.outcome}
        </p>
      )}
    </section>
  );
}
