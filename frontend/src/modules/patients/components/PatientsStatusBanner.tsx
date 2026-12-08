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
      className="mb-4 flex animate-rise items-center gap-3 rounded-[14px] border border-ring bg-primary-soft py-3 pr-3 pl-4"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
        <Icon name="check" className="size-[18px]" />
      </span>
      <p className="flex-1 font-semibold text-ink">{getMessage(message)}</p>
      <Link
        href={dismissHref}
        aria-label="Dismiss message"
        className="flex size-10 items-center justify-center rounded-[10px] text-ink-2 transition-colors hover:bg-ghost-hover hover:text-ink"
      >
        <Icon name="x" className="size-[18px]" />
      </Link>
    </div>
  );
}
