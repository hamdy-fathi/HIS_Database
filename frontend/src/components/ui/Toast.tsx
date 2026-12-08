import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type ToastProps = {
  children: React.ReactNode;
  className?: string; // position, and an animation delay if it should arrive later
};

// A floating confirmation, e.g. "Registered Jana Farouk with ID 1025." in the landing previews.
export function Toast({ children, className }: ToastProps) {
  return (
    <div
      className={cn(
        "flex animate-pop items-center gap-2.5 rounded-[14px] border border-ring bg-surface py-2.5 pr-3.5 pl-2.5 text-sm font-semibold whitespace-nowrap text-ink shadow-raised",
        className,
      )}
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
        <Icon name="check" className="size-4" />
      </span>
      {children}
    </div>
  );
}
