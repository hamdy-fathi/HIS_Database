import { StatusTag } from "@/components/ui/StatusTag";
import { SESSION_STATUS_LABELS, SESSION_STATUS_TONES } from "@/modules/dialysis/labels";
import type { DialysisSession } from "@/modules/dialysis/types";

type SessionStatusTagProps = {
  session: Pick<DialysisSession, "status" | "isOverdue">;
};

export function SessionStatusTag({ session }: SessionStatusTagProps) {
  if (session.isOverdue) return <StatusTag tone="attention">Not recorded</StatusTag>;
  return <StatusTag tone={SESSION_STATUS_TONES[session.status]}>{SESSION_STATUS_LABELS[session.status]}</StatusTag>;
}
