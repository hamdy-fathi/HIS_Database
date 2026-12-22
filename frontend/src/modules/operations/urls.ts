export type OperationsViewName = "planned" | "past";

export function getOperationsUrl(view: OperationsViewName = "planned", query = ""): string {
  const params = new URLSearchParams();
  if (view !== "planned") params.set("view", view);
  if (query) params.set("q", query);
  const queryString = params.toString();
  return queryString ? `/operations?${queryString}` : "/operations";
}

export function getOperationUrl(operationId: number): string {
  return `/operations/${operationId}`;
}
