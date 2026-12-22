import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { DashboardPanel } from "@/modules/dashboard/components/DashboardPanel";
import type { Dashboard } from "@/modules/dashboard/types";

type WaitingListProps = {
  waiting: Dashboard["waiting"];
  className?: string;
};

// What nobody has finished yet, each leading to where it can be done. Nothing waiting is said plainly.
export function WaitingList({ waiting, className }: WaitingListProps) {
  const items = [
    {
      count: waiting.visitsWithoutOutcome,
      one: "past visit has no outcome",
      many: "past visits have no outcome",
      href: "/appointments?period=past&status=booked&doctor=all",
    },
    {
      count: waiting.sessionsNotRecorded,
      one: "past dialysis session is not recorded",
      many: "past dialysis sessions are not recorded",
      href: "/dialysis?view=past",
    },
    {
      count: waiting.operationsNotRecorded,
      one: "past operation is not recorded",
      many: "past operations are not recorded",
      href: "/operations",
    },
    { count: waiting.newInquiries, one: "inquiry has no answer yet", many: "inquiries have no answer yet", href: "/inquiries" },
  ].filter((item) => item.count > 0);

  return (
    <DashboardPanel title="Waiting for someone" description="Not finished yet. Open one to do it." className={className}>
      {items.length === 0 ? (
        <p className="grid flex-1 place-content-center justify-items-center gap-2 rounded-[4px] bg-zebra px-5 py-8 text-center">
          <Icon name="check" className="size-8" />
          Nothing. Everything past is recorded and every inquiry has an answer.
        </p>
      ) : (
        <ul className="flex flex-1 flex-col">
          {items.map((item) => (
            <li key={item.href} className="flex flex-1 border-t-2 border-field-line">
              <Link href={item.href} className="flex min-h-14 flex-1 items-center gap-4 py-2 text-ink no-underline hover:underline">
                <span className="grid h-9 min-w-11 place-items-center rounded-[3px] bg-sun px-2 font-display text-xl leading-none font-bold text-navy">
                  {item.count}
                </span>
                <span className="font-semibold">{item.count === 1 ? item.one : item.many}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </DashboardPanel>
  );
}
