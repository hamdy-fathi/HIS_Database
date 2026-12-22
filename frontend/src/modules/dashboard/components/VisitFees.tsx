import { formatMonth } from "@/lib/dates";
import { DashboardPanel } from "@/modules/dashboard/components/DashboardPanel";
import type { Dashboard } from "@/modules/dashboard/types";

type VisitFeesProps = {
  fees: Dashboard["fees"];
  today: string;
};

function formatPounds(amount: number): string {
  return `${amount.toLocaleString("en-GB", { maximumFractionDigits: 2 })} EGP`;
}

// What patients paid for their completed visits: this month large, last month and all time below.
export function VisitFees({ fees, today }: VisitFeesProps) {
  const rows = [
    { label: "Last month", amount: fees.lastMonth },
    { label: "All visits on file", amount: fees.allTime },
  ];
  return (
    <DashboardPanel title="Visit fees" description="Paid for completed visits">
      <p className="grid flex-1 content-center gap-1 rounded-[4px] bg-zebra px-5 py-6">
        <span className="font-display text-[2.6rem] leading-none font-bold">{formatPounds(fees.thisMonth)}</span>
        <span className="text-muted">{formatMonth(today)} so far</span>
      </p>
      <ul>
        {rows.map((row) => (
          <li key={row.label} className="flex items-baseline justify-between gap-4 border-t-2 border-field-line py-2.5 first:border-t-0">
            <span>{row.label}</span>
            <span className="font-display text-xl font-bold tabular-nums">{formatPounds(row.amount)}</span>
          </li>
        ))}
      </ul>
    </DashboardPanel>
  );
}
