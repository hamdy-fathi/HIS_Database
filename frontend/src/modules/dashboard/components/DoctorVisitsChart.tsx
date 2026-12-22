"use client"; // Recharts draws in the browser

import { Bar, BarChart, LabelList, Tooltip, XAxis, YAxis } from "recharts";
import { ChartArea } from "@/modules/dashboard/components/ChartArea";
import { ChartTable } from "@/modules/dashboard/components/ChartTable";
import { ChartTooltip } from "@/modules/dashboard/components/ChartTooltip";
import { axisProps, drawMotion, fillArea, labelStyle, tooltipCursor } from "@/modules/dashboard/components/chart-style";
import type { Dashboard } from "@/modules/dashboard/types";
import { formatDoctorName } from "@/modules/doctors/types";

type DoctorVisitsChartProps = {
  doctors: Dashboard["completedByDoctor"]; // most first
};

const ROW_HEIGHT = 46; // the chart grows with the department, so names never crowd

export function DoctorVisitsChart({ doctors }: DoctorVisitsChartProps) {
  const data = doctors.map((doctor) => ({ ...doctor, name: formatDoctorName(doctor) }));

  return (
    <>
      <ChartArea minHeight={data.length * ROW_HEIGHT}>
        <BarChart
          responsive
          layout="vertical"
          data={data}
          margin={{ top: 0, right: 40, bottom: 0, left: 0 }}
          style={fillArea}
          aria-label="Completed visits by doctor"
        >
          <XAxis type="number" domain={[0, "dataMax"]} hide />
          <YAxis type="category" dataKey="name" width={185} {...axisProps} interval={0} />
          <Tooltip content={<ChartTooltip />} cursor={tooltipCursor} />
          <Bar dataKey="count" name="Completed visits" fill="var(--color-chart-visits)" radius={[0, 4, 4, 0]} maxBarSize={22} {...drawMotion}>
            <LabelList dataKey="count" position="right" {...labelStyle} />
          </Bar>
        </BarChart>
      </ChartArea>
      <ChartTable
        caption="Completed visits by doctor"
        columns={["Doctor", "Completed visits"]}
        rows={data.map((doctor) => [doctor.name, doctor.count])}
      />
    </>
  );
}
