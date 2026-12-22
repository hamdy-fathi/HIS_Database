// The API's phone rule (backend/docs/api-endpoints.md, "Field rules"): 7 to 15 digits, may start
// with +. Spaces, dashes and brackets are allowed here because the API removes them.
const PHONE_PATTERN = /^\+?[\d\s()-]+$/;

// A required phone, or an optional one when it is filled in. Returns the problem, or undefined.
export function validatePhone(phone: string | null, isRequired: boolean): string | undefined {
  if (!phone) return isRequired ? "Enter a phone number." : undefined;
  const digitCount = phone.replace(/\D/g, "").length;
  if (!PHONE_PATTERN.test(phone) || digitCount < 7 || digitCount > 15) {
    return "Enter a phone number with 7 to 15 digits (+, spaces and dashes are allowed).";
  }
}
