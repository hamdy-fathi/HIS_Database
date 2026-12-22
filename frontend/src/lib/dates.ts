import { HOSPITAL_TIME_ZONE } from "@/config/app";

// Date and time helpers for the whole app. Three shapes are used everywhere, the same as the API's:
//   date       "2026-12-22"                 DATE columns
//   time       "10:30"                      TIME columns and time fields
//   timestamp  "2026-12-22T08:30:00.000Z"   TIMESTAMPTZ columns, always UTC
// Dates are read in UTC, so a day never shifts with the computer's time zone. Timestamps are shown
// in the hospital's time zone.

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const MINUTE = 60_000;

function parseIsoDate(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00Z`);
}

// True only for dates that exist on the calendar ("2023-02-30" is rejected).
export function isRealIsoDate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) return false;
  const date = parseIsoDate(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function isRealTime(value: string): boolean {
  return TIME_PATTERN.test(value);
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

// "2026-12-22" → "Tue 22 Dec"
export function formatWeekdayDate(isoDate: string): string {
  return `${getWeekdayName(isoDate).slice(0, 3)} ${formatDate(isoDate).slice(0, -5)}`;
}

// "2026-12-22" → "Tuesday"
export function getWeekdayName(isoDate: string): string {
  return parseIsoDate(isoDate).toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" });
}

// "2026-12" (or a full date) → "December 2026"
export function formatMonth(isoDate: string): string {
  return parseIsoDate(`${isoDate.slice(0, 7)}-01`).toLocaleDateString("en-GB", {
    month: "long",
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

export function addDays(isoDate: string, days: number): string {
  const date = parseIsoDate(isoDate);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

// The same day some years earlier: "2026-12-22" and 18 → "2008-12-22". 29 February becomes the 28th
// when that year has none.
export function subtractYears(isoDate: string, years: number): string {
  const earlier = `${Number(isoDate.slice(0, 4)) - years}${isoDate.slice(4)}`;
  return isRealIsoDate(earlier) ? earlier : earlier.replace("-02-29", "-02-28");
}

// The Saturday on or before a date: the hospital's week starts on Saturday.
export function getWeekStart(isoDate: string): string {
  return addDays(isoDate, -((parseIsoDate(isoDate).getUTCDay() + 1) % 7));
}

// The moment as the hospital's clock shows it: "2026-12-22 10:30:00".
function toHospitalClock(moment: Date): string {
  return moment.toLocaleString("sv-SE", { timeZone: HOSPITAL_TIME_ZONE });
}

// Timestamp (or Date) → the hospital's date, e.g. getHospitalDate(new Date()) is today.
export function getHospitalDate(moment: string | Date): string {
  return toHospitalClock(new Date(moment)).slice(0, 10);
}

// Timestamp (or Date) → the hospital's time, "10:30".
export function getHospitalTime(moment: string | Date): string {
  return toHospitalClock(new Date(moment)).slice(11, 16);
}

// A date and time read off the hospital's clock → a UTC timestamp. The offset is looked up for that
// day, because Egypt moves its clocks in summer.
export function toTimestamp(isoDate: string, time: string): string {
  const asIfUtc = new Date(`${isoDate}T${time}:00Z`);
  const offset = new Date(`${toHospitalClock(asIfUtc).replace(" ", "T")}Z`).getTime() - asIfUtc.getTime();
  return new Date(asIfUtc.getTime() - offset).toISOString();
}

// The API answers in hospital time ("…T09:00:00+02:00"); the app compares timestamps as text, so
// every one is turned into UTC ("…T07:00:00.000Z"), the same form the mock data and the clock use.
export function toUtc(timestamp: string): string {
  return new Date(timestamp).toISOString();
}

export function addMinutes(timestamp: string, minutes: number): string {
  return new Date(new Date(timestamp).getTime() + minutes * MINUTE).toISOString();
}

export function getMinutesBetween(start: string, end: string): number {
  return Math.round((new Date(end).getTime() - new Date(start).getTime()) / MINUTE);
}

// "10:30" + 45 → "11:15"
export function addMinutesToTime(time: string, minutes: number): string {
  const [hours, mins] = time.split(":").map(Number);
  const total = (hours * 60 + mins + minutes) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

// Timestamp → "Tue 22 Dec 2026, 10:30"
export function formatDateTime(timestamp: string): string {
  const date = getHospitalDate(timestamp);
  return `${getWeekdayName(date).slice(0, 3)} ${formatDate(date)}, ${getHospitalTime(timestamp)}`;
}

// 240 → "4 hours", 90 → "1 h 30 min", 30 → "30 minutes"
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} minutes`;
  if (rest === 0) return `${hours} ${hours === 1 ? "hour" : "hours"}`;
  return `${hours} h ${rest} min`;
}
