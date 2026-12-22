"use client"; // Recharts draws in the browser

import Link from "next/link";
import { Pie, PieChart, Tooltip } from "recharts";
import { StatusTag, type StatusTone } from "@/components/ui/StatusTag";
import { drawMotion } from "@/modules/dashboard/components/chart-style";
import { ChartTooltip } from "@/modules/dashboard/components/ChartTooltip";

type StatusDonutProps = {
  parts: { name: string; tone: StatusTone; count: number; href?: string }[]; // the first is the one that counts
  label: string; // what the donut shows, for screen readers
};

const toneColors: Record<StatusTone, string> = {
  waiting: "var(--color-chart-visits)",
  done: "var(--color-chart-done)",
  stopped: "var(--color-chart-stopped)",
  attention: "var(--color-chart-sessions)",
  problem: "var(--color-chart-problem)",
};

// How a whole divides by status: a ring with the first part's share in the middle, and beside it
// every status with its number. The list is the chart's text, so it needs no separate table.
export function StatusDonut({ parts, label }: StatusDonutProps) {
  const total = parts.reduce((sum, part) => sum + part.count, 0);
  const data = parts.filter((part) => part.count > 0).map((part) => ({ ...part, fill: toneColors[part.tone] }));

  return (
    <div className="flex flex-1 flex-wrap items-center justify-center gap-x-6 gap-y-4">
      <div className="relative size-36 shrink-0">
        <PieChart responsive style={{ width: "100%", height: "100%" }} aria-label={label}>
          <Tooltip content={<ChartTooltip />} wrapperStyle={{ zIndex: 1 }} />
          <Pie
            data={data}
            dataKey="count"
            nameKey="name"
            innerRadius="66%"
            outerRadius="100%"
            startAngle={90}
            endAngle={-270}
            stroke="var(--color-page)"
            strokeWidth={2}
            {...drawMotion}
          />
        </PieChart>
        <p className="pointer-events-none absolute inset-0 grid place-content-center text-center leading-tight">
          <span className="font-display text-[1.7rem] leading-none font-bold">{total > 0 ? Math.round((parts[0].count / total) * 100) : 0}%</span>
          <span className="text-base text-muted">{parts[0].name.toLowerCase()}</span>
        </p>
      </div>
      <ul className="min-w-44 flex-1">
        {parts.map((part) => (
          <li key={part.name} className="flex items-center justify-between gap-4 border-t-2 border-field-line py-2 first:border-t-0">
            {part.href ? (
              <Link href={part.href} className="py-1 text-ink no-underline hover:underline">
                <StatusTag tone={part.tone}>{part.name}</StatusTag>
              </Link>
            ) : (
              <StatusTag tone={part.tone} className="py-1">
                {part.name}
              </StatusTag>
            )}
            <span className="font-display text-2xl leading-none font-bold">{part.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
