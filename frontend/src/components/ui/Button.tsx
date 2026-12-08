import { cn } from "@/lib/cn";

const variantClasses = {
  primary: "bg-primary-600 text-white shadow-sm hover:bg-primary-700 active:bg-primary-800",
  secondary:
    "border border-primary-200 bg-white text-primary-800 hover:border-primary-300 hover:bg-primary-50",
  quiet: "text-slate-700 hover:bg-primary-50 hover:text-primary-800",
  danger: "text-red-700 hover:bg-red-50 hover:text-red-800", // a quiet destructive action, e.g. in table rows
  dangerSolid: "bg-red-600 text-white shadow-sm hover:bg-red-700 active:bg-red-800", // the final "yes, delete"
  inverse: "bg-white text-primary-800 shadow-sm hover:bg-primary-50", // main action on a blue panel
  inverseQuiet: "text-primary-100 hover:bg-white/10 hover:text-white", // minor action on a blue panel
};

const sizeClasses = {
  medium: "h-11 px-5 text-base",
  small: "h-9 px-3 text-sm",
};

type ButtonStyle = {
  variant?: keyof typeof variantClasses;
  size?: keyof typeof sizeClasses;
};

// Shared so a <Link> can look exactly like a button: <Link className={getButtonClasses()} />
export function getButtonClasses({ variant = "primary", size = "medium" }: ButtonStyle = {}) {
  return cn(
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap no-underline",
    "transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60",
    variantClasses[variant],
    sizeClasses[size],
  );
}

type ButtonProps = React.ComponentProps<"button"> & ButtonStyle;

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(getButtonClasses({ variant, size }), className)} {...props} />;
}
