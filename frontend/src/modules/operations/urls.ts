export type OperationsViewName = "planned" | "past";

export function getOperationsUrl(view: OperationsViewName = "planned", query = ""): string {
  const params = new URLSearchParams();
  if (view !== "planned") params.set("view", view);
  if (query) params.set("q", query);
  const queryString = params.toString();
  return queryString ? `/operations?${queryString}` : "/operations";
}

// The API has no GET for one operation: its page finds it among its patient's operations, so the
// URL carries the patient. done: the message to show after an action.
export function getOperationUrl(operationId: number, patientId: number, done?: string): string {
  return `/operations/${operationId}?patient=${patientId}${done ? `&done=${done}` : ""}`;
}

export function getEditOperationUrl(operationId: number, patientId: number): string {
  return `/operations/${operationId}/edit?patient=${patientId}`;
}

export function getNewOperationUrl(patientId: number): string {
  return `/operations/new?patient=${patientId}`;
}
