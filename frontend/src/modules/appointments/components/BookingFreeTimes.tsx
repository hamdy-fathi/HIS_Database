import { formatWeekdayDate } from "@/lib/dates";
import { FreeTimesList } from "@/modules/appointments/components/FreeTimesList";
import type { DoctorFreeTimes } from "@/modules/appointments/types";
import { formatDoctorName } from "@/modules/doctors/types";

type BookingFreeTimesProps = {
  freeTimes: DoctorFreeTimes[];
  doctorId: number | null; // the doctor chosen in the form, if any
};

const TIMES_SHOWN = 3;

// While booking: who is free soonest while no doctor is chosen, then that doctor's
// free times over the next days.
export function BookingFreeTimes({ freeTimes, doctorId }: BookingFreeTimesProps) {
  const chosen = freeTimes.find(({ doctor }) => doctor.id === doctorId);

  return (
    <section aria-labelledby="free-title">
      <h2 id="free-title" className="font-display text-3xl font-bold">
        {chosen ? "Free times" : "Free soonest"}
      </h2>
      <p className="mt-1 mb-3 text-base text-muted">
        {chosen
          ? `${formatDoctorName(chosen.doctor)}: half hours with no visit booked, in clinic hours.`
          : "Each doctor's next half hours with no visit booked, in clinic hours."}
      </p>
      {chosen ? (
        <FreeTimesList days={chosen.days} />
      ) : (
        <ul>
          {freeTimes.map(({ doctor, days }) => {
            const firstDay = days.find(({ times }) => times.length > 0);
            return (
              <li
                key={doctor.id}
                className="flex flex-wrap items-baseline justify-between gap-x-5 border-t-2 border-field-line py-2.5 leading-snug"
              >
                <div>
                  <p className="font-semibold">{formatDoctorName(doctor)}</p>
                  <p className="text-base text-muted">{doctor.specialty}</p>
                </div>
                {firstDay ? (
                  <p className="tabular-nums">
                    <span className="font-semibold">{formatWeekdayDate(firstDay.date)}</span>
                    <span className="block">{firstDay.times.slice(0, TIMES_SHOWN).join(", ")}</span>
                  </p>
                ) : (
                  <p className="text-muted">Nothing free this week</p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
