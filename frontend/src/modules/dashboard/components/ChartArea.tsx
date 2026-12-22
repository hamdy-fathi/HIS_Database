type ChartAreaProps = {
  minHeight?: number; // px, for a chart that grows with its rows
  children: React.ReactNode; // one Recharts chart, with style={fillArea}
};

// The room a chart draws in: as tall as the sheet beside it, so no sheet has an empty foot. Its size is there before the chart is, so nothing moves when it appears.
export function ChartArea({ minHeight = 250, children }: ChartAreaProps) {
  return <div className="relative flex-1" style={{ minHeight }}>{children}</div>;
}
