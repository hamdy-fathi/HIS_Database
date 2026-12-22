import { io } from "next/cache";
import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { cn } from "@/lib/cn";
import { addDays, formatDateTime, getHospitalDate } from "@/lib/dates";
import { cancelAppointmentAction } from "@/modules/appointments/actions";
import { MAX_BOOKING_DAYS_AHEAD } from "@/modules/appointments/api";
import { DecisionForm } from "@/modules/appointments/components/DecisionForm";
import { OutcomeForm } from "@/modules/appointments/components/OutcomeForm";
import { getBookingUrl, getFollowUpUrl, getRescheduleUrl } from "@/modules/appointments/list-url";
import type { Appointment } from "@/modules/appointments/types";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { getNewScheduleUrl } from "@/modules/dialysis/urls";
import { formatDoctorName } from "@/modules/doctors/types";
import { getNewOperationUrl } from "@/modules/operations/urls";
import { getPatientUrl } from "@/modules/patients/list-url";

type AppointmentNextStepsProps = {
  appointment: Appointment;
};

const titleClasses = "font-display text-3xl font-bold";
const stripClasses = "mt-8 flex flex-wrap items-center justify-between gap-x-10 gap-y-4 rounded-[4px] bg-zebra px-5 py-5 sm:px-9";
const quietLinkClasses = cn(getButtonClasses({ variant: "quiet" }), "bg-page");

// What this person can do with this visit now: complete, move or cancel a booked one; carry on
// from a completed one. A doctor closes and carries on from their own visits only; the admin from any.
export async function AppointmentNextSteps({ appointment }: AppointmentNextStepsProps) {
  const user = await getCurrentUser();
  const { patient, doctor } = appointment;
  const actsAsVisitDoctor = user?.id === doctor.id || user?.role === "admin";
  await io(); // "now" belongs to this request, not to a prerender
  const today = getHospitalDate(new Date());

  if (appointment.status === "completed") {
    const canFollowUp = can(user, "completeAppointments") && actsAsVisitDoctor && patient !== null;
    const canDecide = can(user, "decideTreatment") && actsAsVisitDoctor && patient !== null;
    return (
      <>
        <section aria-labelledby="next-title" className={stripClasses}>
          <h2 id="next-title" className={titleClasses}>
            What happens next
          </h2>
          <div className="flex flex-wrap gap-3">
            {canFollowUp && (
              <Link href={getFollowUpUrl(appointment.id)} className={getButtonClasses()}>
                Book follow-up
              </Link>
            )}
            {patient && can(user, "planDialysis") && (
              <Link href={getNewScheduleUrl(patient.id)} className={quietLinkClasses}>
                Plan dialysis
              </Link>
            )}
            {patient && can(user, "planOperations") && (
              <Link href={getNewOperationUrl(patient.id)} className={quietLinkClasses}>
                Plan operation
              </Link>
            )}
            {patient && can(user, "bookAppointments") && (
              <Link href={getBookingUrl({ patientId: patient.id, doctorId: doctor.id })} className={quietLinkClasses}>
                Book another visit
              </Link>
            )}
            {patient && (
              <Link href={getPatientUrl(patient.id)} className={quietLinkClasses}>
                Open patient history
              </Link>
            )}
          </div>
        </section>
        {canDecide && (
          <section aria-labelledby="decision-title" className="mt-9 flex flex-col gap-3">
            <h2 id="decision-title" className={titleClasses}>
              Decide the treatment
            </h2>
            <p className="text-muted">
              Dialysis or an operation for {patient.fullName}. The decision goes into the patient&apos;s history. Save one
              for each treatment you decide on.
            </p>
            <DecisionForm appointmentId={appointment.id} tomorrow={addDays(today, 1)} lastDay={addDays(today, MAX_BOOKING_DAYS_AHEAD)} />
          </section>
        )}
      </>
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
        {patient && can(user, "bookAppointments") && (
          <Link href={getBookingUrl({ patientId: patient.id, doctorId: doctor.id })} className={getButtonClasses()}>
            Book again
          </Link>
        )}
      </section>
    );
  }

  const hasStarted = appointment.scheduledAt <= new Date().toISOString();
  const canChange = can(user, "changeAppointments") && (user?.role !== "doctor" || actsAsVisitDoctor);
  const patientName = patient?.fullName ?? "The deleted patient";

  return (
    <div className="mt-9 grid gap-x-[4%] gap-y-9 lg:grid-cols-2">
      <section aria-labelledby="complete-title" className="flex flex-col gap-3">
        <h2 id="complete-title" className={titleClasses}>
          Complete the visit
        </h2>
        {can(user, "completeAppointments") && actsAsVisitDoctor ? (
          <OutcomeForm appointmentId={appointment.id} />
        ) : (
          <p className="text-muted">{formatDoctorName(doctor)} writes the outcome, signed in as the doctor of this visit.</p>
        )}
      </section>
      {canChange && (
        <section aria-labelledby="change-title" className="flex flex-col gap-3">
          <h2 id="change-title" className={titleClasses}>
            Change the booking
          </h2>
          {hasStarted ? (
            <p className="text-muted">The visit has started, so it can no longer be moved or cancelled.</p>
          ) : (
            <>
              <p className="text-muted">
                Move it to another free time of {formatDoctorName(doctor)}, or cancel it and give the time back. For another
                doctor, cancel it and book again.
              </p>
              <div className="mt-1 flex flex-wrap gap-3">
                <Link href={getRescheduleUrl(appointment.id)} className={getButtonClasses({ variant: "quiet" })}>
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
                    {patientName} with {formatDoctorName(doctor)}, {formatDateTime(appointment.scheduledAt)}. The time becomes
                    free for others. The visit stays in the patient&apos;s history as cancelled.
                  </p>
                </ConfirmButton>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}

