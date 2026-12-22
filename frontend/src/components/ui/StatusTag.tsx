import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

const toneStyles: Record<string, { icon: IconName; className: string }> = {
  waiting: { icon: "clock", className: "bg-door text-white" }, // booked, scheduled
  done: { icon: "check", className: "bg-leaf text-white" }, // completed, resolved
  stopped: { icon: "minus", className: "bg-muted text-page" }, // cancelled, ended
  attention: { icon: "alert", className: "bg-sun text-navy" }, // someone needs to act
  problem: { icon: "x", className: "bg-danger-solid text-white" }, // missed
};

export type StatusTone = "waiting" | "done" | "stopped" | "attention" | "problem";

type StatusTagProps = {
  tone: StatusTone;
  children: React.ReactNode; // the status in words
  className?: string;
};

// A small enamel plate and the status in words. The words carry the meaning; the colour and the
// sign only make it quick to scan.
export function StatusTag({ tone, children, className }: StatusTagProps) {
  const style = toneStyles[tone];
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold whitespace-nowrap text-ink", className)}>
      <span className={cn("grid size-6 shrink-0 place-items-center rounded-[3px]", style.className)}>
        <Icon name={style.icon} className="size-4 stroke-[2.25]" />
      </span>
      {children}
    </span>
  );
}
