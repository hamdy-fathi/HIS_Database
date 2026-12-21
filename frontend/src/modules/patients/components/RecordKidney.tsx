import { cn } from "@/lib/cn";
import { RECORD_PARTS } from "@/modules/patients/record";

// The record drawn as a kidney: eight parts round an open centre, one per detail (record.ts).
// Mustard = recorded, pale and dashed = missing. The HIS logo is a different shape on purpose:
// a solid kidney with a doorway. A record always shows its parts and a count or ID in the middle.

const angle = (index: number) => -122.5 + 35 * index;
const LENGTHS = [140, 166, 162, 150, 150, 162, 166, 140]; // long at the poles: a kidney, not a wheel

function point(radius: number, degrees: number): [number, number] {
  const radians = (degrees * Math.PI) / 180;
  return [Number((radius * Math.cos(radians)).toFixed(1)), Number((radius * Math.sin(radians)).toFixed(1))];
}
const at = (radius: number, degrees: number) => point(radius, degrees).join(" ");

// The outline: a smooth curve through points that follow the parts, folding in at the open side.
const OUTLINE = (() => {
  const ring = (
    [
      [-166, 60], [-150, 118], [-127, 154], [-95, 184], [-62, 182], [-31, 172], [0, 168],
      [31, 172], [62, 182], [95, 184], [127, 154], [150, 118], [166, 60],
    ] as const
  ).map(([degrees, radius]) => point(radius, degrees));
  let path = `M${ring[0].join(" ")}`;
  for (let index = 0; index < ring.length - 1; index++) {
    const [p0, p1, p2, p3] = [ring[index - 1] ?? ring[index], ring[index], ring[index + 1], ring[index + 2] ?? ring[index + 1]];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6].map((n) => n.toFixed(1)).join(" ");
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6].map((n) => n.toFixed(1)).join(" ");
    path += `C${c1} ${c2} ${p2.join(" ")}`;
  }
  return `${path}Q-30 0 ${ring[0].join(" ")}z`;
})();

// A part: narrow at the centre, wide at the edge, its outer side following the kidney.
function partPath(outer: number, inner = 62, half = 12.4) {
  return `M${at(inner, -half * 0.3)}L${at(outer, -half)}A${outer} ${outer} 0 0 1 ${at(outer, half)}L${at(inner, half * 0.3)}Q${at(inner - 6, 0)} ${at(inner, -half * 0.3)}z`;
}

type RecordKidneyProps = {
  recorded: boolean[]; // one per detail, in RECORD_PARTS order (getRecordCompleteness().recorded)
  centre?: string; // the count ("6/8") or the patient ID; empty for none
  labels?: boolean; // the details' names round the edge (the landing chart)
  animated?: boolean; // parts grow in, one after another, when they become recorded
  compact?: boolean; // the small kidney in a table row: no inner line, no dashes
  title: string; // what a screen reader hears, e.g. "6 of 8 details recorded"
  className?: string; // the size, e.g. "w-36"
};

export function RecordKidney({ recorded, centre = "", labels = false, animated = false, compact = false, title, className }: RecordKidneyProps) {
  const isLongCentre = centre.length > 4;
  return (
    <svg
      viewBox={labels ? "-196 -226 470 452" : "-178 -196 380 392"}
      role="img"
      aria-label={title}
      className={cn("block h-auto overflow-visible", className)}
    >
      <path d={OUTLINE} fill="var(--color-kidney)" />
      {!compact && <path d={OUTLINE} transform="scale(.93) translate(4 0)" fill="none" stroke="var(--color-white)" strokeWidth={3} opacity={0.85} />}
      {RECORD_PARTS.map((part, index) => {
        const isOn = recorded[index];
        return (
          <path
            key={`${part.field}-${isOn}`} // a new element when it turns on, so the grow-in plays again
            d={partPath(LENGTHS[index] * 0.84)}
            transform={`rotate(${angle(index)})`}
            fill={isOn ? "var(--color-kidney-on)" : "var(--color-kidney-off)"}
            stroke={isOn ? "var(--color-kidney-on)" : compact ? "none" : "var(--color-white)"}
            strokeWidth={isOn ? 2 : 2.5}
            strokeDasharray={isOn ? undefined : "5 5"}
            strokeLinejoin="round"
            className={cn(isOn && animated && "origin-centre-box animate-part")}
            style={isOn && animated ? { animationDelay: `${index * 40}ms` } : undefined}
          />
        );
      })}
      <path d="M-30 0C-84 0-104 30-112 96" fill="none" stroke="var(--color-kidney)" strokeWidth={compact ? 34 : 30} strokeLinecap="round" />
      <circle r={46} fill={compact ? "var(--color-page)" : "var(--color-white)"} stroke="var(--color-navy)" strokeWidth={compact ? 0 : 5} />
      {centre && (
        <text
          y={isLongCentre ? 8 : 12}
          textAnchor="middle"
          className={cn("font-display font-bold", isLongCentre ? "text-[24px]" : "text-[34px]")}
          fill="var(--color-navy)"
        >
          {centre}
        </text>
      )}
      {labels &&
        RECORD_PARTS.map((part, index) => {
          const radians = (angle(index) * Math.PI) / 180;
          const radius = LENGTHS[index] * 1.03 + 30;
          const cos = Math.cos(radians);
          return (
            <text
              key={part.field}
              x={(radius * cos).toFixed(0)}
              y={(radius * Math.sin(radians) + 6).toFixed(0)}
              textAnchor={Math.abs(cos) < 0.3 ? "middle" : cos > 0 ? "start" : "end"}
              className={cn("text-[21px]", recorded[index] ? "font-semibold" : "font-normal")}
              fill={recorded[index] ? "var(--color-ink)" : "var(--color-muted)"}
            >
              {part.shortLabel}
            </text>
          );
        })}
    </svg>
  );
}
