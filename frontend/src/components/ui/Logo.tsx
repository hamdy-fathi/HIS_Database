import { KidneyMark } from "@/components/ui/KidneyMark";
import { APP_NAME } from "@/config/app";
import { cn } from "@/lib/cn";

type LogoProps = {
  size?: "medium" | "large";
  markClassName?: string; // the mark's colour: brick on light, mustard or white on dark
  className?: string;
};

// The kidney mark beside the HIS wordmark. Brick mark and ink lettering unless told otherwise.
export function Logo({ size = "medium", markClassName = "text-brick", className }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <KidneyMark className={cn(size === "large" ? "h-12" : "h-10", markClassName)} />
      <span className={cn("font-display leading-none font-bold", size === "large" ? "text-[38px]" : "text-[32px]")}>
        {APP_NAME}
      </span>
    </span>
  );
}
