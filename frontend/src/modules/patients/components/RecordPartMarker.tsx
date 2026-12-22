import { cn } from "@/lib/cn";

type RecordPartMarkerProps = {
  recorded: boolean;
};

// A small pyramid before a field's label: filled in mustard once the field fills its part of the
// record kidney, dashed until then. The words beside it say the same, so it is decoration for sight.
export function RecordPartMarker({ recorded }: RecordPartMarkerProps) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="size-5 shrink-0 overflow-visible">
      <path
        d="M10 2l8 14q-8 3.5-16 0z"
        fill={recorded ? "var(--color-kidney-on)" : "none"}
        stroke={recorded ? "var(--color-kidney-on)" : "var(--color-field-line)"}
        strokeWidth={2.5}
        strokeDasharray={recorded ? undefined : "4 3"}
        strokeLinejoin="round"
        className={cn(recorded && "origin-center animate-part")}
      />
    </svg>
  );
}
