// Joins class names and skips empty ones.
// Example: cn("px-4", isActive && "bg-highlight") → "px-4 bg-highlight"
export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
