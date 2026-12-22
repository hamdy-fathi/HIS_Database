import { formControlClasses } from "@/components/ui/Input";
import { cn } from "@/lib/cn";

type TextareaProps = React.ComponentProps<"textarea">;

// A text box for several lines, with the same border, focus ring and red error border as Input.
// min-h-40 wins over the one-line height in the shared classes. The label and error live in FormField.
export function Textarea({ className, ...props }: TextareaProps) {
  return <textarea className={cn(formControlClasses, "min-h-40 resize-y py-3 leading-normal", className)} {...props} />;
}
