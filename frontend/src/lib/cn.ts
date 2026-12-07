// Joins class names and skips empty ones.
// Example: cn("px-4", isActive && "bg-primary-50") → "px-4 bg-primary-50"
export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
