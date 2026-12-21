import { useId } from "react";
import { cn } from "@/lib/cn";

type DoorsProps = {
  x: number; // centre of the doorway
  floor: number; // y of the floor
  width: number;
  height: number;
  open?: boolean; // the leaves stand open; also opens when data-open is set on the group
  openClassName?: string; // extra state that opens the leaves, e.g. "group-hover/team:scale-x-[0.16]"
  leafClassName?: string; // e.g. an opening animation on load
  children?: React.ReactNode; // what you see through the doorway, drawn with the floor at y = 0
};

// A double door in a white arch, the leaves with plain push bars. The leaves fold back on their
// hinges (scaleX) when open; the transition stays even when the state comes from CSS.
export function Doors({ x, floor, width: w, height: h, open = false, openClassName, leafClassName, children }: DoorsProps) {
  const clipId = useId();
  const leaf = cn(
    "[transform-box:fill-box] transition-transform duration-[450ms] ease-swing group-data-open/door:scale-x-[0.16]",
    openClassName,
    leafClassName,
  );

  return (
    <g transform={`translate(${x} ${floor})`} className="group/door" data-open={open || undefined}>
      <path d={`M${-w / 2 - 14} 0V${-h + w / 2}a${w / 2 + 14} ${w / 2 + 14} 0 0 1 ${w + 28} 0V0z`} fill="var(--color-white)" />
      <clipPath id={clipId}>
        <path d={`M${-w / 2} 0V${-h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V0z`} />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <rect x={-w / 2} y={-h} width={w} height={h} fill="var(--color-doorway)" />
        <rect x={-w / 2} y={-h * 0.3} width={w} height={h * 0.3} fill="var(--color-brick)" />
        {children}
        <g className={cn("origin-left", leaf)}>
          <rect x={-w / 2} y={-h} width={w / 2 - 1} height={h} fill="var(--color-door)" />
          <rect x={-w * 0.19} y={-h * 0.6} width={w * 0.065} height={h * 0.36} rx={w * 0.03} fill="var(--color-white)" />
        </g>
        <g className={cn("origin-right", leaf)}>
          <rect x={1} y={-h} width={w / 2} height={h} fill="var(--color-door-shade)" />
          <rect x={w * 0.125} y={-h * 0.6} width={w * 0.065} height={h * 0.36} rx={w * 0.03} fill="var(--color-white)" />
        </g>
      </g>
    </g>
  );
}
