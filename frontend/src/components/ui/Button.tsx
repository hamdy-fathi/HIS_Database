import { cn } from "@/lib/cn";

const variantClasses = {
  primary: "bg-primary-600 text-white hover:bg-primary-700",
  secondary: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50",
};

type ButtonProps = React.ComponentProps<"button"> & {
  variant?: keyof typeof variantClasses;
};

export function Button({ variant = "primary", className, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
