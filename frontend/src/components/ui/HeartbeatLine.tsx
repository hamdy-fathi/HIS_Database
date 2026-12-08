import { cn } from "@/lib/cn";

const TRACE = "M0 70 H330 L344 60 L358 70 H392 L402 86 L418 14 L434 104 L446 70 H560 L582 54 L604 70 H1000";

type HeartbeatLineProps = {
  className?: string; // position and size, e.g. "absolute inset-x-0 bottom-10 h-28"
};

// The heartbeat trace across the deep teal panels: a faint track, with a bright line that draws over it.
// Purely decorative. Stretches to any width; the stroke keeps its thickness.
export function HeartbeatLine({ className }: HeartbeatLineProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1000 120" preserveAspectRatio="none" className={cn("w-full", className)}>
      <path d={TRACE} fill="none" strokeWidth={2} vectorEffect="non-scaling-stroke" className="stroke-brand-dot" />
      <path
        d={TRACE}
        fill="none"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        className="animate-trace stroke-trace [stroke-dasharray:3200]"
      />
    </svg>
  );
}
