// Reads one text field of a submitted form, without spaces at the ends ("" when it is missing).
export function readText(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

// Keeps only the fields that failed a check, so an empty object means "no errors".
// Example: { fullName: undefined, email: "Enter a valid email" } → { email: "Enter a valid email" }
export function collectFieldErrors<Field extends string>(
  checks: Partial<Record<Field, string | undefined>>,
): Partial<Record<Field, string>> {
  return Object.fromEntries(Object.entries(checks).filter(([, problem]) => problem)) as Partial<Record<Field, string>>;
}
