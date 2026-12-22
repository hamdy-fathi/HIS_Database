import type { StatusTone } from "@/components/ui/StatusTag";
import type { OperationStatus } from "@/modules/operations/types";

export const OPERATION_STATUS_LABELS: Record<OperationStatus, string> = {
  scheduled: "Scheduled",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const OPERATION_STATUS_TONES: Record<OperationStatus, StatusTone> = {
  scheduled: "waiting",
  completed: "done",
  cancelled: "stopped",
};
