export type OperationsViewName = "all" | "planned" | "past";

// Every operation, or one tab of them: /operations?view=planned&q=
export function getOperationsUrl(view: OperationsViewName = "all", query = ""): string {
  const params = new URLSearchParams();
  if (view !== "all") params.set("view", view);
  if (query) params.set("q", query);
  const queryString = params.toString();
  return queryString ? `/operations?${queryString}` : "/operations";
}

// done: the message to show after an action. ?patient= is left over from before the API had a GET
// for one operation; nothing reads it now, and dropping it means changing every form that links here.
export function getOperationUrl(operationId: number, patientId: number, done?: string): string {
  return `/operations/${operationId}?patient=${patientId}${done ? `&done=${done}` : ""}`;
}

export function getEditOperationUrl(operationId: number, patientId: number): string {
  return `/operations/${operationId}/edit?patient=${patientId}`;
}

// decisionId: the doctor's decision to book, already chosen in the form.
export function getNewOperationUrl(patientId: number, decisionId?: number): string {
  return `/operations/new?patient=${patientId}${decisionId ? `&decision=${decisionId}` : ""}`;
}

// The signed-in patient chooses the date of their own operation decision.
export function getOwnOperationUrl(decisionId: number): string {
  return `/my-record/operation?decision=${decisionId}`;
}
