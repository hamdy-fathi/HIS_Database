import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type NoticeProps = {
  icon?: IconName;
  className?: string;
  children: React.ReactNode;
};

// A quiet note about how something works. Not for errors (ErrorMessage) or results (StatusToast).
export function Notice({ icon = "alert", className, children }: NoticeProps) {
  return (
    <div className={cn("flex items-start gap-3 rounded-[4px] bg-zebra px-4 py-3 text-base text-ink", className)}>
      <Icon name={icon} className="mt-0.5 size-5" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
