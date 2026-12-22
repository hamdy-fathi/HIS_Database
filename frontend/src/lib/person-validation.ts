import { addDays, getHospitalDate, isRealIsoDate, subtractYears } from "@/lib/dates";

// The rules every person in HIS shares (the `users` table): patients, doctors and staff.
// The same rules as the API (backend/docs/api-endpoints.md, "Field rules"), checked here first
// so people get friendly messages. Each returns the problem, or undefined when the value is fine.

export type Sex = "male" | "female";

const OLDEST_BIRTH_DATE = "1900-01-01";

// How old the department's own people can be, in full years. A doctor has finished medical school.
// Past the oldest age the year was almost certainly mistyped. Patients can be any age.
export type AgeLimits = { who: string; youngest: number; oldest: number };
export const STAFF_AGE: AgeLimits = { who: "A staff member", youngest: 18, oldest: 80 };
export const DOCTOR_AGE: AgeLimits = { who: "A doctor", youngest: 23, oldest: 80 };

const NATIONAL_ID_PATTERN = /^\d{14}$/;
const PHONE_PATTERN = /^\+?[\d\s()-]+$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateFullName(fullName: string): string | undefined {
  if (fullName.length < 2) return "Enter the full name (at least 2 characters).";
  if (fullName.length > 150) return "The name must be 150 characters or fewer.";
}

export function validateNationalId(nationalId: string): string | undefined {
  if (!NATIONAL_ID_PATTERN.test(nationalId)) return "The national ID must be exactly 14 digits.";
}

export function validateSex(sex: string): string | undefined {
  if (sex !== "male" && sex !== "female") return "Choose male or female.";
}

// The first and last birth dates allowed today, for the date field and the check below.
export function getBirthDateLimits(limits: AgeLimits | undefined, today: string): { earliest: string; latest: string } {
  if (!limits) return { earliest: OLDEST_BIRTH_DATE, latest: today };
  return {
    earliest: addDays(subtractYears(today, limits.oldest + 1), 1), // still that old, until tomorrow
    latest: subtractYears(today, limits.youngest), // their birthday is today
  };
}

export function validateDateOfBirth(dateOfBirth: string, limits?: AgeLimits): string | undefined {
  const today = getHospitalDate(new Date());
  const { earliest, latest } = getBirthDateLimits(limits, today);
  if (!dateOfBirth) return "Enter the date of birth.";
  if (!isRealIsoDate(dateOfBirth)) return "Enter a real date.";
  if (dateOfBirth > today) return "The date of birth can't be in the future.";
  if (dateOfBirth < OLDEST_BIRTH_DATE) return "The date of birth must be on or after 1 Jan 1900.";
  if (limits && dateOfBirth > latest) return `${limits.who} must be at least ${limits.youngest} years old.`;
  if (limits && dateOfBirth < earliest) return `This date makes them older than ${limits.oldest}. Check the year.`;
}

export function validatePhone(phone: string | null, isRequired: boolean): string | undefined {
  if (!phone) return isRequired ? "Enter a phone number." : undefined;
  const digitCount = phone.replace(/\D/g, "").length;
  if (!PHONE_PATTERN.test(phone) || digitCount < 7 || digitCount > 15) {
    return "Enter a phone number with 7 to 15 digits (+, spaces and dashes are allowed).";
  }
}

export function validateEmail(email: string): string | undefined {
  if (!email) return "Enter an email address.";
  if (!EMAIL_PATTERN.test(email) || email.length > 254) return "Enter an email address like name@example.com.";
}

export function validatePassword(password: string): string | undefined {
  if (password.length < 8) return "The password must be at least 8 characters.";
  if (password.length > 128) return "The password must be 128 characters or fewer.";
}
