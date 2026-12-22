import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { formatDateTime } from "@/lib/dates";
import { cancelAppointmentAction } from "@/modules/appointments/actions";
import { TYPE_LABELS } from "@/modules/appointments/labels";
import { getOwnVisitMoveUrl } from "@/modules/appointments/list-url";
import type { Appointment } from "@/modules/appointments/types";
import { formatDoctorName } from "@/modules/doctors/types";

type OwnVisitsProps = {
  visits: Appointment[]; // the patient's booked visits, soonest first
};

// The first thing on a patient's own page: when they are expected, moving or cancelling a visit,
// and booking another one.
export function OwnVisits({ visits }: OwnVisitsProps) {
  return (
    <section
      aria-labelledby="visits-title"
      className="mb-9 flex animate-rise flex-wrap items-start justify-between gap-x-10 gap-y-5 rounded-[4px] bg-zebra px-5 py-5 sm:px-8"
    >
      <div className="min-w-0 flex-[1_1_24rem]">
        <h2 id="visits-title" className="font-display text-2xl font-bold">
          {visits.length === 1 ? "Your next visit" : "Your next visits"}
        </h2>
        {visits.length > 0 ? (
          <ul className="mt-2 grid gap-x-8 gap-y-4 sm:grid-cols-2 xl:grid-cols-3">
            {visits.map((visit) => {
              const hasStarted = visit.scheduledAt <= new Date().toISOString();
              return (
                <li key={visit.id} className="flex flex-col gap-2 leading-snug">
                  <div>
                    <p className="font-semibold">{formatDateTime(visit.scheduledAt)}</p>
                    <p className="text-base">
                      {TYPE_LABELS[visit.type]} with {formatDoctorName(visit.doctor)}
                    </p>
                  </div>
                  {!hasStarted && (
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={getOwnVisitMoveUrl(visit.id)}
                        aria-label={`Move the visit of ${formatDateTime(visit.scheduledAt)}`}
                        className={`${getButtonClasses({ variant: "quiet", size: "small" })} bg-page`}
                      >
                        Move
                      </Link>
                      <ConfirmButton
                        label="Cancel visit"
                        ariaLabel={`Cancel the visit of ${formatDateTime(visit.scheduledAt)}`}
                        keepLabel="Keep visit"
                        pendingLabel="Cancelling…"
                        title="Cancel this visit?"
                        size="small"
                        action={cancelAppointmentAction.bind(null, visit.id)}
                      >
                        <p>
                          {TYPE_LABELS[visit.type]} with {formatDoctorName(visit.doctor)}, {formatDateTime(visit.scheduledAt)}.
                          The time becomes free for other patients.
                        </p>
                      </ConfirmButton>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-1">You have no visit booked.</p>
        )}
      </div>
      <Link href="/book-visit" className={getButtonClasses()}>
        Book visit
      </Link>
    </section>
  );
}
