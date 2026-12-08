import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import type { PatientListStatus } from "@/modules/patients/list-url";

type PatientsStatusBannerProps = {
  status: PatientListStatus;
  patientId: number;
  patientName: string | null; // null after a delete: the record is gone
  dismissHref: string; // the same list page without the message
};

function getMessage({ status, patientId, patientName }: Omit<PatientsStatusBannerProps, "dismissHref">) {
  const name = patientName ?? `Patient ${patientId}`;
  if (status === "created") return `Registered ${name} with ID ${patientId}.`;
  if (status === "updated") return `Saved changes to ${name}.`;
  return `Deleted patient ${patientId}.`;
}

// Tells staff what their last action did, right where they land.
export function PatientsStatusBanner({ dismissHref, ...message }: PatientsStatusBannerProps) {
  return (
    <div
      role="status"
      className="mb-4 flex items-center gap-3 rounded-xl bg-primary-600 px-4 py-3 text-white shadow-card"
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white text-primary-700">
        <Icon name="check" className="size-4" />
      </span>
      <p className="flex-1 font-semibold">{getMessage(message)}</p>
      <Link
        href={dismissHref}
        aria-label="Dismiss message"
        className="rounded-md p-1 text-primary-100 hover:bg-white/10 hover:text-white"
      >
        <Icon name="x" />
      </Link>
    </div>
  );
}
