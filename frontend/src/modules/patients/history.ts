import type { IconName } from "@/components/ui/Icon";
import type { StatusTone } from "@/components/ui/StatusTag";
import { formatMonth, getHospitalDate } from "@/lib/dates";
import type { HistoryEntry, HistoryKind } from "@/modules/patients/types";

// How a patient's history is named, grouped and linked on their profile and in their own area.

export const HISTORY_KINDS: Record<HistoryKind, { label: string; icon: IconName }> = {
  visit: { label: "Visits", icon: "calendar" },
  decision: { label: "Decisions", icon: "pencil" },
  session: { label: "Dialysis", icon: "drop" },
  operation: { label: "Operations", icon: "scalpel" },
  file: { label: "Files", icon: "file" },
};

export function getHistoryStatus(entry: HistoryEntry): { label: string; tone: StatusTone } | null {
  if (entry.isOverdue) return { label: "Not recorded yet", tone: "attention" };
  if (entry.status === "planned") return { label: "Planned", tone: "waiting" };
  if (entry.status === "done") return { label: "Completed", tone: "done" };
  if (entry.status === "missed") return { label: "Missed", tone: "problem" };
  if (entry.status === "cancelled") return { label: "Cancelled", tone: "stopped" };
  return null; // a file or a decision has no status
}

// Where staff open an entry. A file is in the list further down the same page. A decision has no
// page of its own (only patients see decisions in their history).
export function getHistoryUrl({ kind, id }: HistoryEntry): string | null {
  if (kind === "visit") return `/appointments/${id}`;
  if (kind === "session") return `/dialysis/sessions/${id}`;
  if (kind === "operation") return `/operations/${id}`;
  if (kind === "file") return "#files";
  return null;
}

// Planned entries soonest first, then everything that already has a result, newest first.
export function splitHistory(entries: HistoryEntry[]): { coming: HistoryEntry[]; past: HistoryEntry[] } {
  const isComing = (entry: HistoryEntry) => entry.status === "planned" && !entry.isOverdue;
  return { coming: entries.filter(isComing).reverse(), past: entries.filter((entry) => !isComing(entry)) };
}

export function groupByMonth(entries: HistoryEntry[]): { month: string; entries: HistoryEntry[] }[] {
  const groups: { month: string; entries: HistoryEntry[] }[] = [];
  for (const entry of entries) {
    const month = formatMonth(getHospitalDate(entry.timestamp));
    if (groups.at(-1)?.month !== month) groups.push({ month, entries: [] });
    groups.at(-1)!.entries.push(entry);
  }
  return groups;
}
