import { Icon } from "@/components/ui/Icon";
import { formControlClasses } from "@/components/ui/Input";
import { cn } from "@/lib/cn";

type SelectProps = React.ComponentProps<"select">;

// A drop-down that looks like Input, with our own chevron. The label, hint and error live in FormField.
export function Select({ className, ...props }: SelectProps) {
  return (
    <div className="relative">
      <select className={cn(formControlClasses, "cursor-pointer appearance-none pr-12", className)} {...props} />
      <Icon name="chevronDown" className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-ink" />
    </div>
  );
}
