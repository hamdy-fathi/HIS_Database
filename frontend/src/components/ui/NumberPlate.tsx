import { cn } from "@/lib/cn";

type NumberPlateProps = {
  size?: "small" | "large";
  className?: string; // e.g. an arrival animation
  children: React.ReactNode;
};

// A brick enamel plate for a number that identifies something, like a door number.
export function NumberPlate({ size = "small", className, children }: NumberPlateProps) {
  return (
    <span
      className={cn(
        "keyline inline-grid place-items-center rounded-[4px] bg-plate font-display leading-none font-bold text-on-plate",
        size === "large" ? "h-20 min-w-36 px-7 text-5xl after:inset-1.5" : "h-9 min-w-16 px-2.5 text-xl",
        className,
      )}
    >
      {children}
    </span>
  );
}
