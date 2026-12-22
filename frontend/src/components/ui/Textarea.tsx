import { formControlClasses } from "@/components/ui/Input";
import { cn } from "@/lib/cn";

type TextareaProps = React.ComponentProps<"textarea">;

// A field for a few sentences that looks like Input. The label, hint and error live in FormField.
export function Textarea({ className, rows = 4, ...props }: TextareaProps) {
  return <textarea rows={rows} className={cn(formControlClasses, "h-auto min-h-28 resize-y py-3", className)} {...props} />;
}
