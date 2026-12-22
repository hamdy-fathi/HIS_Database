import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { StatusTag } from "@/components/ui/StatusTag";
import { getHospitalDate, getHospitalTime, getWeekdayName } from "@/lib/dates";
import { getHistoryStatus, getHistoryUrl, HISTORY_KINDS } from "@/modules/patients/history";
import type { HistoryEntry } from "@/modules/patients/types";

type HistoryRowProps = {
  entry: HistoryEntry;
  isLinked: boolean; // staff open the visit, session or operation; patients only read it
  showMonth?: boolean; // when the rows are not under a month's heading
};

// One line of the history: the day in large figures, then what it was and what came of it.
export function HistoryRow({ entry, isLinked, showMonth = false }: HistoryRowProps) {
  const date = getHospitalDate(entry.timestamp);
  const status = getHistoryStatus(entry);
  const url = isLinked || entry.kind === "file" ? getHistoryUrl(entry) : null;
  const month = new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });

  return (
    <li className="grid grid-cols-[3.75rem_minmax(0,1fr)] gap-x-4 border-t-2 border-field-line py-3.5">
      <p className="leading-none">
        <span className="block font-display text-[2.1rem] font-bold">{Number(date.slice(-2))}</span>
        <span className="text-base text-muted">{showMonth ? month : getWeekdayName(date).slice(0, 3)}</span>
      </p>
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-start justify-between gap-x-5 gap-y-1">
          <p className="flex min-w-0 items-start gap-2 font-semibold">
            <Icon name={HISTORY_KINDS[entry.kind].icon} className="mt-1 size-5" />
            {url ? (
              <Link
                href={url}
                className="min-w-0 wrap-anywhere text-ink underline decoration-field-line hover:decoration-ink"
              >
                {entry.title}
              </Link>
            ) : (
              <span className="min-w-0 wrap-anywhere">{entry.title}</span>
            )}
          </p>
          {status && <StatusTag tone={status.tone}>{status.label}</StatusTag>}
        </div>
        {entry.showsTime ? (
          <p className="text-base text-muted">
            {showMonth && `${getWeekdayName(date)}, `}
            {getHospitalTime(entry.timestamp)}
          </p>
        ) : (
          showMonth && <p className="text-base text-muted">{getWeekdayName(date)}</p>
        )}
        {entry.outcome && <p className="max-w-[65ch] whitespace-pre-line">{entry.outcome}</p>}
        {entry.facts.length > 0 && <p className="text-base">{entry.facts.join("; ")}</p>}
        {entry.notes && <p className="max-w-[65ch] text-base whitespace-pre-line text-muted">Notes: {entry.notes}</p>}
      </div>
    </li>
  );
}
