// Joins class names and skips empty ones.
// Example: cn("px-4", isActive && "bg-primary-soft") → "px-4 bg-primary-soft"
export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
