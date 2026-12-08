import { formControlClasses } from "@/components/ui/Input";
import { cn } from "@/lib/cn";

type SelectProps = React.ComponentProps<"select">;

// A drop-down that looks like Input. The label, hint and error live in FormField.
export function Select({ className, ...props }: SelectProps) {
  return <select className={cn(formControlClasses, "h-11 px-3", className)} {...props} />;
}
