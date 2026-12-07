import { cn } from "@/lib/cn";

type InputProps = React.ComponentProps<"input"> & {
  label?: string;
};

export function Input({ label, className, ...props }: InputProps) {
  const input = (
    <input
      className={cn(
        "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm",
        "focus:border-primary-600 focus:ring-2 focus:ring-primary-100 focus:outline-none",
        className,
      )}
      {...props}
    />
  );

  if (!label) return input;

  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      {input}
    </label>
  );
}
