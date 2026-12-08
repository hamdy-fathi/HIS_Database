import { cn } from "@/lib/cn";

const variantClasses = {
  primary: "bg-primary text-on-primary font-bold shadow-button hover:bg-primary-hover",
  secondary: "border border-input-border bg-surface text-ink hover:bg-ghost-hover",
  quiet: "text-ink-2 hover:bg-ghost-hover hover:text-ink",
  danger: "text-danger-text hover:bg-danger-soft", // a quiet destructive action, e.g. in a menu
  dangerOutline: "border border-danger-border font-bold text-danger-text hover:bg-danger-soft", // opens the delete dialog
  dangerSolid: "bg-danger font-bold text-on-danger hover:bg-danger-hover", // the final "yes, delete"
  onBrand: "border border-brand-line font-bold text-brand-ink hover:bg-brand-line", // on a deep teal panel
  onSide: "text-side-muted hover:bg-side-hover hover:text-side-ink", // minor action on the sidebar
};

const sizeClasses = {
  large: "h-13 rounded-xl px-6 text-base",
  medium: "h-12 rounded-xl px-5 text-[15px]",
  small: "h-10 rounded-[10px] px-4 text-sm",
};

type ButtonStyle = {
  variant?: keyof typeof variantClasses;
  size?: keyof typeof sizeClasses;
};

// Shared so a <Link> can look exactly like a button: <Link className={getButtonClasses()} />
// "group": an icon inside can move on hover, e.g. an arrow with group-hover:translate-x-0.5.
export function getButtonClasses({ variant = "primary", size = "medium" }: ButtonStyle = {}) {
  return cn(
    "group inline-flex cursor-pointer items-center justify-center gap-2 font-semibold whitespace-nowrap no-underline",
    "transition-[background-color,color,box-shadow,translate] duration-150 hover:-translate-y-px active:translate-y-0",
    "disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0",
    variantClasses[variant],
    sizeClasses[size],
  );
}

type ButtonProps = React.ComponentProps<"button"> & ButtonStyle;

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(getButtonClasses({ variant, size }), className)} {...props} />;
}
