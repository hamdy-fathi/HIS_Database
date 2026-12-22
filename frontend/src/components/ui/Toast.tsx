import { cn } from "@/lib/cn";

type ToastProps = {
  action?: React.ReactNode; // e.g. a link that dismisses the message
  className?: string;
  children: React.ReactNode;
};

// A navy sign that confirms what just happened, near the bottom of the screen.
// The caller gives it role="status" (or wraps it) so screen readers announce it.
export function Toast({ action, className, children }: ToastProps) {
  return (
    <div
      className={cn(
        "keyline fixed bottom-6 left-1/2 z-40 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 animate-rise items-center gap-4 rounded-[4px] bg-sign py-3 pr-3 pl-6 font-semibold text-on-sign after:inset-1.5",
        className,
      )}
    >
      <span className="min-w-0">{children}</span>
      {action}
    </div>
  );
}
