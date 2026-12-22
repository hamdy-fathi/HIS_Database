import type { TooltipContentProps } from "recharts";

// What Recharts shows beside the bar or slice you point at, as one of the app's navy signs.
export function ChartTooltip({ active, label, payload }: Partial<TooltipContentProps>) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-[4px] bg-sign px-3.5 py-2.5 text-base leading-snug text-on-sign">
      {label !== undefined && <p className="font-semibold">{label}</p>}
      {payload.map((entry) => (
        <p key={String(entry.name)} className="flex items-center gap-2">
          <span aria-hidden="true" className="size-3 rounded-[2px]" style={{ backgroundColor: entry.payload?.fill ?? entry.color }} />
          {entry.value} {String(entry.name).toLowerCase()}
        </p>
      ))}
    </div>
  );
}
