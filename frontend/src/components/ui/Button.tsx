import { cn } from "@/lib/cn";

const variantClasses = {
  // The main action: an enamel sign in door blue (mustard at night), with a line inside its edge.
  primary: "keyline bg-key text-on-key hover:bg-key-hover",
  // A second choice next to the main one, e.g. Cancel.
  quiet: "border-2 border-field-line text-ink hover:bg-zebra",
  // The final "yes, delete".
  danger: "keyline bg-danger-solid text-on-danger hover:bg-danger-hover",
  // Opens the delete dialog: red words, no fill.
  dangerQuiet: "border-2 border-danger text-danger hover:bg-zebra",
};

const sizeClasses = {
  large: "h-15 px-8 text-xl",
  medium: "h-12 px-6 text-lg",
  small: "h-11 px-4 text-base",
};

type ButtonStyle = {
  variant?: keyof typeof variantClasses;
  size?: keyof typeof sizeClasses;
};

// Shared so a <Link> can look exactly like a button: <Link className={getButtonClasses()} />
export function getButtonClasses({ variant = "primary", size = "medium" }: ButtonStyle = {}) {
  return cn(
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-[5px] font-semibold whitespace-nowrap no-underline",
    "transition-[background-color,color,translate] duration-150 active:translate-y-0.5",
    "disabled:cursor-not-allowed disabled:opacity-60 disabled:active:translate-y-0",
    variantClasses[variant],
    sizeClasses[size],
  );
}

type ButtonProps = React.ComponentProps<"button"> & ButtonStyle;

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(getButtonClasses({ variant, size }), className)} {...props} />;
}
