"use client"; // Recharts draws in the browser

import { Bar, BarChart, CartesianGrid, Legend, Tooltip, XAxis, YAxis } from "recharts";
import { formatWeekdayDate } from "@/lib/dates";
import { ChartArea } from "@/modules/dashboard/components/ChartArea";
import { ChartTable } from "@/modules/dashboard/components/ChartTable";
import { ChartTooltip } from "@/modules/dashboard/components/ChartTooltip";
import { axisProps, drawMotion, fillArea, gridProps, tooltipCursor } from "@/modules/dashboard/components/chart-style";
import type { Dashboard } from "@/modules/dashboard/types";

type WeekAheadChartProps = {
  days: Dashboard["weekAhead"];
  withTreatment: boolean; // sessions and operations too (mock mode only)
};

const SERIES = [
  { key: "sessions", name: "Dialysis sessions", color: "var(--color-chart-sessions)" },
  { key: "visits", name: "Visits", color: "var(--color-chart-visits)" },
  { key: "operations", name: "Operations", color: "var(--color-chart-operations)" },
] as const;

// How full each of the next seven days is, and with what: one stacked bar a day.
export function WeekAheadChart({ days, withTreatment }: WeekAheadChartProps) {
  const series = withTreatment ? SERIES : SERIES.filter((entry) => entry.key === "visits");
  const data = days.map((day, index) => ({ ...day, label: index === 0 ? "Today" : formatWeekdayDate(day.date) }));

  return (
    <>
      <ChartArea>
        <BarChart
          responsive
          data={data}
          margin={{ top: 8, right: 4, bottom: 0, left: -24 }}
          style={fillArea}
          aria-label="Bookings on each of the next seven days"
        >
          <CartesianGrid vertical={false} {...gridProps} />
          <XAxis dataKey="label" {...axisProps} interval="preserveStart" />
          <YAxis allowDecimals={false} {...axisProps} axisLine={false} />
          <Tooltip content={<ChartTooltip />} cursor={tooltipCursor} />
          {withTreatment && (
            <Legend
              verticalAlign="top"
              align="left"
              iconType="square"
              itemSorter={null} // in the order of the bars, from the bottom up
              wrapperStyle={{ paddingLeft: 24, paddingBottom: 14 }}
              formatter={(name) => <span className="mr-2 text-base text-ink">{name}</span>}
            />
          )}
          {series.map((entry) => (
            <Bar
              key={entry.key}
              dataKey={entry.key}
              name={entry.name}
              stackId="day"
              fill={entry.color}
              stroke="var(--color-page)" // a thin gap between the parts of a bar
              strokeWidth={2}
              maxBarSize={44}
              {...drawMotion}
            />
          ))}
        </BarChart>
      </ChartArea>
      <ChartTable
        caption="Bookings on each of the next seven days"
        columns={["Day", ...series.map((entry) => entry.name)]}
        rows={data.map((day) => [day.label, ...series.map((entry) => day[entry.key])])}
      />
    </>
  );
}
