// Date helpers for patient records. Dates are stored as ISO strings ("1999-05-17")
// and always read in UTC, so a day never shifts with the computer's time zone.

function parseIsoDate(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00Z`);
}

// "1999-05-17" → "17 May 1999": the one date format used everywhere in the app.
export function formatDate(isoDate: string): string {
  return parseIsoDate(isoDate).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

// "1999-05-17" → "27 years" (or "8 months" / "under 1 month" for babies).
// `today` is passed in, never read here: pages decide when the clock is read (see next/cache io()).
export function formatAge(isoDate: string, today: Date): string {
  const birth = parseIsoDate(isoDate);
  let months =
    (today.getUTCFullYear() - birth.getUTCFullYear()) * 12 + (today.getUTCMonth() - birth.getUTCMonth());
  if (today.getUTCDate() < birth.getUTCDate()) months -= 1;

  if (months >= 12) {
    const years = Math.floor(months / 12);
    return `${years} ${years === 1 ? "year" : "years"}`;
  }
  if (months >= 1) return `${months} ${months === 1 ? "month" : "months"}`;
  return "under 1 month";
}
