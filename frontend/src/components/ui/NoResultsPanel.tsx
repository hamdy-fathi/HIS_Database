import Link from "next/link";
import { Doors } from "@/components/illustrations/Doors";
import { getButtonClasses } from "@/components/ui/Button";
import { StatePanel } from "@/components/ui/StatePanel";

type NoResultsPanelProps = {
  query: string;
  hint: string; // what to try instead, e.g. "Check the spelling, or type the exact patient ID."
  showAllHref: string; // the same list without the search
};

// A search that found nothing: a closed door, what to try, and the way back to the whole list.
export function NoResultsPanel({ query, hint, showAllHref }: NoResultsPanelProps) {
  return (
    <StatePanel
      picture={
        <svg viewBox="0 0 250 230" aria-hidden="true" className="h-28 w-auto">
          <Doors x={125} floor={226} width={150} height={200} />
        </svg>
      }
      title={`Nothing found for “${query}”`}
      description={hint}
      actions={
        <Link href={showAllHref} className={getButtonClasses({ variant: "quiet" })}>
          Show all
        </Link>
      }
    />
  );
}
