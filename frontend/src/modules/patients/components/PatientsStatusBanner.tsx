import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Toast } from "@/components/ui/Toast";
import type { PatientListStatus } from "@/modules/patients/list-url";

type PatientsStatusBannerProps = {
  status: PatientListStatus;
  patientId: number;
  patientName: string | null; // null after a delete: the record is gone
  dismissHref: string; // the same list page without the message
};

function getMessage({ status, patientId, patientName }: Omit<PatientsStatusBannerProps, "dismissHref">) {
  const name = patientName ?? `Patient ${patientId}`;
  if (status === "created") return `Registered ${name}. Patient ID ${patientId}.`;
  if (status === "updated") return `Saved changes to ${name}.`;
  return `Deleted patient ${patientId}.`;
}

// Tells staff what their last action did, right where they land.
export function PatientsStatusBanner({ dismissHref, ...message }: PatientsStatusBannerProps) {
  return (
    <div role="status">
      <Toast
        action={
          <Link
            href={dismissHref}
            aria-label="Dismiss message"
            className="relative z-10 flex size-10 items-center justify-center rounded-[3px] text-on-sign hover:bg-door"
          >
            <Icon name="x" className="size-5" />
          </Link>
        }
      >
        {getMessage(message)}
      </Toast>
    </div>
  );
}
