"use client"; // Recharts draws in the browser

import { Bar, BarChart, CartesianGrid, LabelList, Tooltip, XAxis, YAxis } from "recharts";
import { formatMonth } from "@/lib/dates";
import { ChartArea } from "@/modules/dashboard/components/ChartArea";
import { ChartTable } from "@/modules/dashboard/components/ChartTable";
import { ChartTooltip } from "@/modules/dashboard/components/ChartTooltip";
import { axisProps, drawMotion, fillArea, gridProps, labelStyle, tooltipCursor } from "@/modules/dashboard/components/chart-style";
import type { Dashboard } from "@/modules/dashboard/types";

type MonthlyVisitsChartProps = {
  months: Dashboard["completedByMonth"]; // oldest first; the last one is not over yet
};

export function MonthlyVisitsChart({ months }: MonthlyVisitsChartProps) {
  const data = months.map((entry) => ({ ...entry, label: formatMonth(entry.month).slice(0, 3) }));

  return (
    <>
      <ChartArea>
        <BarChart
          responsive
          data={data}
          margin={{ top: 24, right: 4, bottom: 0, left: -24 }}
          style={fillArea}
          aria-label="Completed visits by month"
        >
          <CartesianGrid vertical={false} {...gridProps} />
          <XAxis dataKey="label" {...axisProps} interval={0} />
          <YAxis allowDecimals={false} {...axisProps} axisLine={false} />
          <Tooltip content={<ChartTooltip />} cursor={tooltipCursor} />
          <Bar dataKey="count" name="Completed visits" fill="var(--color-chart-visits)" radius={[4, 4, 0, 0]} maxBarSize={44} {...drawMotion}>
            <LabelList dataKey="count" position="top" {...labelStyle} />
          </Bar>
        </BarChart>
      </ChartArea>
      <ChartTable
        caption="Completed visits by month"
        columns={["Month", "Completed visits"]}
        rows={months.map((entry) => [formatMonth(entry.month), entry.count])}
      />
    </>
  );
}
