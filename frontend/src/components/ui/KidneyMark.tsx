import { cn } from "@/lib/cn";

// The HIS mark: one solid kidney with a doorway cut through it, the department you walk into.
// Always a single colour (it takes the text colour), never with parts or a number: those mean a record.
export const KIDNEY_MARK_PATH =
  "M38 4C54 3 62 17 62 32C62 47 54 61 38 60C25 59 17 52 17 44C17 39 25 39 31 35Q34 32 31 29C25 25 17 25 17 20C17 11 25 5 38 4ZM39 47V35.5a6.25 6.25 0 0 1 12.5 0V47z";

type KidneyMarkProps = {
  className?: string; // height and colour, e.g. "h-10 text-brick"
};

export function KidneyMark({ className }: KidneyMarkProps) {
  return (
    <svg viewBox="14 0 50 64" aria-hidden="true" className={cn("h-10 w-auto shrink-0 fill-current", className)}>
      <path fillRule="evenodd" d={KIDNEY_MARK_PATH} />
    </svg>
  );
}
