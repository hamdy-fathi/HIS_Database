import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { contactDetails } from "@/config/contact";
import { formatDateTime } from "@/lib/dates";
import { TYPE_LABELS } from "@/modules/appointments/labels";
import type { Appointment } from "@/modules/appointments/types";
import { formatDoctorName } from "@/modules/doctors/types";

type OwnVisitsProps = {
  visits: Appointment[]; // the patient's booked visits, soonest first
};

// The first thing on a patient's own page: when they are expected, and booking another visit.
export function OwnVisits({ visits }: OwnVisitsProps) {
  return (
    <section
      aria-labelledby="visits-title"
      className="mb-9 flex animate-rise flex-wrap items-center justify-between gap-x-10 gap-y-5 rounded-[4px] bg-zebra px-5 py-5 sm:px-8"
    >
      <div className="min-w-0 flex-[1_1_24rem]">
        <h2 id="visits-title" className="font-display text-2xl font-bold">
          {visits.length === 1 ? "Your next visit" : "Your next visits"}
        </h2>
        {visits.length > 0 ? (
          <ul className="mt-2 grid gap-x-8 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
            {visits.map((visit) => (
              <li key={visit.id} className="leading-snug">
                <p className="font-semibold">{formatDateTime(visit.scheduledAt)}</p>
                <p className="text-base">
                  {TYPE_LABELS[visit.type]} with {formatDoctorName(visit.doctor)}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1">You have no visit booked.</p>
        )}
        <p className="mt-3 text-base text-muted">
          To move or cancel a visit, call reception on <span className="whitespace-nowrap">{contactDetails.phone}</span>.
        </p>
      </div>
      <Link href="/book-visit" className={getButtonClasses()}>
        Book visit
      </Link>
    </section>
  );
}
