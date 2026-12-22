import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { SYNC_LABELS } from "@/modules/appointments/labels";
import type { CalendarSync } from "@/modules/appointments/types";

type CalendarSyncTagProps = {
  sync: CalendarSync;
  compact?: boolean; // the sign only, where there is no room for the words; they are still read out
  className?: string;
};

// Where a visit stands in the doctor's Google calendar. Screens that show it also show CalendarSyncNote.
export function CalendarSyncTag({ sync, compact = false, className }: CalendarSyncTagProps) {
  const { label, icon } = SYNC_LABELS[sync];
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)} title={compact ? label : undefined}>
      <Icon name={icon} className="size-[1.2em]" />
      <span className={cn(compact && "sr-only")}>{label}</span>
    </span>
  );
}
