import { cn } from "@/lib/cn";

type ToastProps = {
  action?: React.ReactNode; // e.g. a link that dismisses the message
  className?: string;
  children: React.ReactNode;
};

// A navy sign that confirms what just happened, at the top right: just under the header's signs, so it
// never covers Log out, and on long messages it wraps instead of crossing the page.
// The caller gives it role="status" (or wraps it) so screen readers announce it.
export function Toast({ action, className, children }: ToastProps) {
  return (
    <div
      className={cn(
        "keyline fixed top-20 right-4 z-40 flex w-max max-w-[min(30rem,calc(100vw-2rem))] animate-pop items-center sm:right-6 gap-4 rounded-[4px] bg-sign py-3 pr-3 pl-6 font-semibold text-on-sign after:inset-1.5",
        className,
      )}
    >
      <span className="min-w-0">{children}</span>
      {action}
    </div>
  );
}
