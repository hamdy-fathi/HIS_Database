import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Toast } from "@/components/ui/Toast";

type StatusToastProps = {
  dismissHref: string; // the same page without the message
  children: React.ReactNode; // what the last action did, e.g. "Visit cancelled."
};

// Says what the last action did, right where people land after it.
export function StatusToast({ dismissHref, children }: StatusToastProps) {
  return (
    <div role="status">
      <Toast
        action={
          <Link
            href={dismissHref}
            scroll={false}
            aria-label="Dismiss message"
            className="relative z-10 flex size-11 items-center justify-center rounded-[3px] text-on-sign hover:bg-door"
          >
            <Icon name="x" className="size-5" />
          </Link>
        }
      >
        {children}
      </Toast>
    </div>
  );
}
