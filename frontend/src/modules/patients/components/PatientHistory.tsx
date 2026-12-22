"use client"; // filters by kind and shows more, without reloading

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { HistoryRow } from "@/modules/patients/components/HistoryRow";
import { groupByMonth, HISTORY_KINDS, splitHistory, type HistoryLinks } from "@/modules/patients/history";
import type { HistoryEntry, HistoryKind } from "@/modules/patients/types";

type PatientHistoryProps = {
  entries: HistoryEntry[]; // newest first
  links: HistoryLinks | null; // null: the patient's own, read only
};

const COMING_SHOWN = 4; // the next week or so; a dialysis schedule plans a dozen sessions ahead
const PAST_SHOWN = 12;

// Visits, dialysis sessions, operations and files in one dated list: what is planned next, then
// what has happened, newest first.
export function PatientHistory({ entries, links }: PatientHistoryProps) {
  const [kind, setKind] = useState<HistoryKind | null>(null);
  const [showsAllComing, setShowsAllComing] = useState(false);
  const [pastShown, setPastShown] = useState(PAST_SHOWN);

  const { coming, past } = splitHistory(kind ? entries.filter((entry) => entry.kind === kind) : entries);
  const kinds = (Object.keys(HISTORY_KINDS) as HistoryKind[]).filter((name) => entries.some((entry) => entry.kind === name));
  const shownComing = showsAllComing ? coming : coming.slice(0, COMING_SHOWN);

  return (
    <section aria-labelledby="history-title" className="flex min-w-0 flex-col">
      <h2 id="history-title" className="font-display text-3xl font-bold">
        History
      </h2>

      {entries.length === 0 && (
        <p className="mt-4 rounded-[4px] bg-zebra px-4 py-12 text-center text-muted">
          Nothing has happened yet. The first visit will appear here.
        </p>
      )}

      {kinds.length > 1 && (
        <div role="group" aria-label="Show in the history" className="mt-4 flex flex-wrap gap-2">
          {[null, ...kinds].map((name) => (
            <button
              key={name ?? "all"}
              type="button"
              aria-pressed={kind === name}
              onClick={() => setKind(name)}
              className={cn(
                "h-11 cursor-pointer rounded-[4px] border-2 px-4 text-base font-semibold transition-colors",
                kind === name ? "border-sign bg-sign text-on-sign" : "border-field-line text-ink hover:bg-zebra",
              )}
            >
              {name ? HISTORY_KINDS[name].label : "Everything"}
            </button>
          ))}
        </div>
      )}

      {coming.length > 0 && (
        <section aria-labelledby="coming-title" className="mt-7">
          <h3 id="coming-title" className="mb-3 font-display text-2xl font-bold">
            Coming up
          </h3>
          <ol>
            {shownComing.map((entry) => (
              <HistoryRow key={`${entry.kind}-${entry.id}`} entry={entry} links={links} showMonth />
            ))}
          </ol>
          {coming.length > shownComing.length && (
            <Button variant="quiet" size="small" className="mt-1" onClick={() => setShowsAllComing(true)}>
              Show {coming.length - shownComing.length} more planned
            </Button>
          )}
        </section>
      )}

      {groupByMonth(past.slice(0, pastShown)).map(({ month, entries: monthEntries }) => (
        <section key={month} aria-label={month} className="mt-7">
          <h3 className="mb-3 font-display text-2xl font-bold">{month}</h3>
          <ol>
            {monthEntries.map((entry) => (
              <HistoryRow key={`${entry.kind}-${entry.id}`} entry={entry} links={links} />
            ))}
          </ol>
        </section>
      ))}
      {past.length > pastShown && (
        <Button variant="quiet" className="mt-3 self-start" onClick={() => setPastShown(pastShown + PAST_SHOWN * 2)}>
          Show older
        </Button>
      )}
    </section>
  );
}
