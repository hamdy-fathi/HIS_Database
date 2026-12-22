import Link from "next/link";
import { formatWeekdayDate } from "@/lib/dates";
import type { DialysisSession } from "@/modules/dialysis/types";
import { getSessionUrl } from "@/modules/dialysis/urls";

type LastSessionProps = {
  session: DialysisSession | null; // null: none is recorded yet
};

const headerClasses = "py-2.5 pr-4 font-semibold";
const cellClasses = "py-2.5 pr-4 tabular-nums";

// What was measured the last time, before and after like the fields above it, and what that nurse
// or doctor left in the notes. A reading that is far from it is easy to spot.
export function LastSession({ session }: LastSessionProps) {
  return (
    <section aria-labelledby="last-session-title">
      <h2 id="last-session-title" className="font-display text-3xl font-bold">
        Last session
      </h2>
      {session ? (
        <>
          <p className="mt-1 mb-3 text-muted">
            <Link
              href={getSessionUrl(session.id, session.sessionDate)}
              className="inline-block py-1 font-semibold text-ink underline decoration-field-line hover:decoration-ink"
            >
              {formatWeekdayDate(session.sessionDate)}
            </Link>
            {session.machine?.stationNumber && `, station ${session.machine.stationNumber}`}
          </p>
          <table className="w-full table-fixed border-b-2 border-field-line text-left">
            <thead>
              <tr>
                <th className={headerClasses}>
                  <span className="sr-only">Reading</span>
                </th>
                <th scope="col" className={headerClasses}>
                  Before
                </th>
                <th scope="col" className={headerClasses}>
                  After
                </th>
              </tr>
            </thead>
            <tbody className="[&>tr]:border-t-2 [&>tr]:border-field-line">
              <tr>
                <th scope="row" className={headerClasses}>
                  Weight
                </th>
                <td className={cellClasses}>{session.preWeightKg} kg</td>
                <td className={cellClasses}>{session.postWeightKg} kg</td>
              </tr>
              <tr>
                <th scope="row" className={headerClasses}>
                  Blood pressure
                </th>
                <td className={cellClasses}>
                  {session.preBpSystolic}/{session.preBpDiastolic}
                </td>
                <td className={cellClasses}>
                  {session.postBpSystolic}/{session.postBpDiastolic}
                </td>
              </tr>
              <tr>
                <th scope="row" className={headerClasses}>
                  Fluid removed
                </th>
                <td className={cellClasses} colSpan={2}>
                  {session.fluidRemovedMl?.toLocaleString("en-GB")} ml
                </td>
              </tr>
            </tbody>
          </table>
          <p className="mt-3 whitespace-pre-line">
            <span className="font-semibold">Notes:</span> {session.notes ?? <span className="text-muted">none</span>}
          </p>
        </>
      ) : (
        <p className="mt-2 text-muted">No session is recorded for this patient before this one.</p>
      )}
    </section>
  );
}
