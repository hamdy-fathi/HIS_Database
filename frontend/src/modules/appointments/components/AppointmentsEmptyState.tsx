import Link from "next/link";
import { Chair } from "@/components/illustrations/Chair";
import { getButtonClasses } from "@/components/ui/Button";
import { StatePanel } from "@/components/ui/StatePanel";
import { getAppointmentsUrl } from "@/modules/appointments/list-url";

// No visit matches the filters: say so, and offer the way back to everything.
export function AppointmentsEmptyState() {
  return (
    <StatePanel
      picture={
        <svg viewBox="-110 -100 220 104" aria-hidden="true" className="h-24 w-auto">
          <g transform="translate(-40 0)">
            <Chair />
          </g>
          <g transform="translate(40 0)">
            <Chair />
          </g>
        </svg>
      }
      title="No visits match"
      description="Try another date range, doctor or status."
      actions={
        <Link
          href={getAppointmentsUrl({ period: "all", status: null, doctorId: null, query: "" })}
          className={getButtonClasses({ variant: "quiet" })}
        >
          Show every visit
        </Link>
      }
    />
  );
}
