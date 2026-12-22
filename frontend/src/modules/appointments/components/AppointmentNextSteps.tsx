import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { cn } from "@/lib/cn";
import { formatDateTime, getHospitalDate } from "@/lib/dates";
import { cancelAppointmentAction } from "@/modules/appointments/actions";
import { OutcomeForm } from "@/modules/appointments/components/OutcomeForm";
import { getAppointmentUrl, getBookingUrl } from "@/modules/appointments/list-url";
import type { Appointment } from "@/modules/appointments/types";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { formatDoctorName } from "@/modules/doctors/types";
import { getPatientUrl } from "@/modules/patients/list-url";

type AppointmentNextStepsProps = {
  appointment: Appointment;
};

const titleClasses = "font-display text-3xl font-bold";
const stripClasses = "mt-8 flex flex-wrap items-center justify-between gap-x-10 gap-y-4 rounded-[4px] bg-zebra px-5 py-5 sm:px-9";

// What this person can do with this visit now: complete, move or cancel a booked one; carry on
// from a completed one.
export async function AppointmentNextSteps({ appointment }: AppointmentNextStepsProps) {
  const user = await getCurrentUser();
  const { patient, doctor } = appointment;

  if (appointment.status === "completed") {
    return (
      <section aria-labelledby="next-title" className={stripClasses}>
        <h2 id="next-title" className={titleClasses}>
          What happens next
        </h2>
        <div className="flex flex-wrap gap-3">
          {can(user, "bookAppointments") && (
            <Link href={getBookingUrl({ followUpOfId: appointment.id })} className={getButtonClasses()}>
              Book follow-up
            </Link>
          )}
          {can(user, "planDialysis") && (
            <Link href={`/dialysis/schedules/new?patient=${patient.id}`} className={cn(getButtonClasses({ variant: "quiet" }), "bg-page")}>
              Plan dialysis
            </Link>
          )}
          <Link href={getPatientUrl(patient.id)} className={cn(getButtonClasses({ variant: "quiet" }), "bg-page")}>
            Open patient history
          </Link>
        </div>
      </section>
    );
  }

  if (appointment.status === "cancelled") {
    return (
      <section aria-labelledby="next-title" className={stripClasses}>
        <div>
          <h2 id="next-title" className={titleClasses}>
            This visit was cancelled
          </h2>
          <p className="mt-1">Its time is free again. Book a new visit if the patient still needs one.</p>
        </div>
        {can(user, "bookAppointments") && (
          <Link href={getBookingUrl({ patientId: patient.id, doctorId: doctor.id })} className={getButtonClasses()}>
            Book again
          </Link>
        )}
      </section>
    );
  }

  const isOwnVisit = can(user, "completeAppointments") && user?.id === doctor.id;
  const isInFuture = getHospitalDate(appointment.scheduledAt) > getHospitalDate(new Date());

  return (
    <div className="mt-9 grid gap-x-[4%] gap-y-9 lg:grid-cols-2">
      <section aria-labelledby="complete-title" className="flex flex-col gap-3">
        <h2 id="complete-title" className={titleClasses}>
          Complete the visit
        </h2>
        {isInFuture ? (
          <p className="text-muted">The outcome can be written on the day of the visit.</p>
        ) : isOwnVisit ? (
          <OutcomeForm appointmentId={appointment.id} />
        ) : (
          <p className="text-muted">{formatDoctorName(doctor)} writes the outcome, signed in as the doctor of this visit.</p>
        )}
      </section>
      {can(user, "bookAppointments") && (
        <section aria-labelledby="change-title" className="flex flex-col gap-3">
          <h2 id="change-title" className={titleClasses}>
            Change the booking
          </h2>
          <p className="text-muted">
            Move it to another time with {formatDoctorName(doctor)}, or cancel it and give the time back. For another
            doctor, cancel it and book again.
          </p>
          <div className="mt-1 flex flex-wrap gap-3">
            <Link href={`${getAppointmentUrl(appointment.id)}/reschedule`} className={getButtonClasses({ variant: "quiet" })}>
              Reschedule
            </Link>
            <ConfirmButton
              label="Cancel visit"
              keepLabel="Keep visit"
              pendingLabel="Cancelling…"
              title="Cancel this visit?"
              action={cancelAppointmentAction.bind(null, appointment.id)}
            >
              <p>
                {patient.fullName} with {formatDoctorName(doctor)}, {formatDateTime(appointment.scheduledAt)}. The time
                becomes free for others. The visit stays in the patient&apos;s history as cancelled.
              </p>
            </ConfirmButton>
          </div>
        </section>
      )}
    </div>
  );
}
