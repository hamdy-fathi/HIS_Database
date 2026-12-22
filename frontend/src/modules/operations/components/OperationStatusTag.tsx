import { StatusTag } from "@/components/ui/StatusTag";
import { OPERATION_STATUS_LABELS, OPERATION_STATUS_TONES } from "@/modules/operations/labels";
import type { Operation } from "@/modules/operations/types";

type OperationStatusTagProps = {
  operation: Pick<Operation, "status" | "isOverdue">;
};

export function OperationStatusTag({ operation }: OperationStatusTagProps) {
  if (operation.isOverdue) return <StatusTag tone="attention">Not recorded</StatusTag>;
  return <StatusTag tone={OPERATION_STATUS_TONES[operation.status]}>{OPERATION_STATUS_LABELS[operation.status]}</StatusTag>;
}
