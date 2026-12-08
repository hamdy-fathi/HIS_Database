import { cn } from "@/lib/cn";

const sizeClasses = {
  thin: { stripe: "h-1", checker: "h-3 [--checker-square:0.375rem]" },
  regular: { stripe: "h-1.5", checker: "h-6 [--checker-square:0.75rem]" },
  bold: { stripe: "h-2", checker: "h-10 [--checker-square:1.25rem]" },
};

type LiveryBandProps = {
  size?: keyof typeof sizeClasses;
  className?: string;
};

// The app's signature: the red reflective stripe over two rows of blue/white checks,
// like the side of an ambulance. Purely decorative.
export function LiveryBand({ size = "regular", className }: LiveryBandProps) {
  return (
    <div aria-hidden="true" className={cn("w-full", className)}>
      <div className={cn("bg-red-600", sizeClasses[size].stripe)} />
      <div className={cn("livery-checker", sizeClasses[size].checker)} />
    </div>
  );
}
