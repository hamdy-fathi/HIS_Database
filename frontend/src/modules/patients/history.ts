import type { IconName } from "@/components/ui/Icon";
import type { StatusTone } from "@/components/ui/StatusTag";
import { formatMonth, getHospitalDate } from "@/lib/dates";
import { getSessionUrl } from "@/modules/dialysis/urls";
import { getOperationUrl } from "@/modules/operations/urls";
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

// What staff may open from a patient's history: the kinds whose page the signed-in person can see
// (can() with each page's permission), and the patient, whom an operation's URL names.
// null: the patient's own history, which is read only.
// onlyDoctorId: the viewer is a doctor, and the API shows a doctor only their own visits.
export type HistoryLinks = { patientId: number; kinds: HistoryKind[]; onlyDoctorId: number | null };

// Where an entry opens. A file is in the list further down the same page. A decision has no page of
// its own (reception picks it when planning the treatment).
export function getHistoryUrl(entry: HistoryEntry, links: HistoryLinks | null): string | null {
  const { kind, id } = entry;
  if (kind === "file") return "#files";
  if (!links || !links.kinds.includes(kind)) return null;
  if (kind === "visit") {
    return links.onlyDoctorId === null || entry.doctorId === links.onlyDoctorId ? `/appointments/${id}` : null;
  }
  if (kind === "session") return getSessionUrl(id, getHospitalDate(entry.timestamp));
  if (kind === "operation") return getOperationUrl(id, links.patientId);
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
