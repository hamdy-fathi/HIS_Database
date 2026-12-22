// What every Recharts chart on the dashboard shares, so they read as one set. The colours are the
// theme's variables, so the charts change with day and night by themselves.
export const axisProps = {
  tickLine: false,
  axisLine: { stroke: "var(--color-field-line)", strokeWidth: 1.5 },
  tick: { fill: "var(--color-ink)", fontSize: 16 },
} as const;

export const gridProps = { stroke: "var(--color-field-line)", strokeOpacity: 0.35 } as const;

export const labelStyle = { fill: "var(--color-ink)", fontSize: 17, fontWeight: 600 } as const;

export const tooltipCursor = { fill: "var(--color-zebra)" } as const;

// How long the marks take to draw. Recharts skips it by itself when the visitor asks for less motion.
export const drawMotion = { animationBegin: 0, animationDuration: 600 } as const;

export const fillArea = { position: "absolute", inset: 0, width: "100%", height: "100%" } as const;
