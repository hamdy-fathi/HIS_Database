// Reads a text field from a submitted form, without the spaces around it.
export function readText(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

// An empty optional field becomes null, as the API expects.
export function readOptionalText(formData: FormData, name: string): string | null {
  return readText(formData, name) || null;
}

// An empty file input still sends a File with size 0: treat it as "no file".
export function readFile(formData: FormData, name: string): File | null {
  const entry = formData.get(name);
  return entry instanceof File && entry.size > 0 ? entry : null;
}

// Reads a whole positive number, such as an ID from a URL or a form. Null when it isn't one.
export function parseId(value: unknown): number | null {
  const id = Number(value);
  return typeof value === "string" && Number.isInteger(id) && id > 0 ? id : null;
}

// Keeps only the fields that have a problem, so an empty object means "no errors".
export function keepErrors<Field extends string>(errors: Partial<Record<Field, string | undefined>>): Partial<Record<Field, string>> {
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message)) as Partial<Record<Field, string>>;
}
