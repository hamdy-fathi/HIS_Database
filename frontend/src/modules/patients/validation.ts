import type { PatientInput } from "@/modules/patients/types";

export type PatientField = "fullName" | "dateOfBirth" | "phone" | "email" | "photo";
export type PatientFieldErrors = Partial<Record<PatientField, string>>;

type PatientFormResult = {
  values: PatientInput;
  photo: File | null;
  removePhoto: boolean; // edit only: the "Remove current photo" box was ticked
  errors: PatientFieldErrors;
};

const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_AGE_YEARS = 130;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[\d\s-]+$/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

// True only for dates that exist on the calendar ("2023-02-30" is rejected).
function isRealIsoDate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validateFullName(fullName: string): string | undefined {
  if (fullName.length < 2) return "Enter the patient's full name (at least 2 characters).";
  if (fullName.length > 100) return "The name must be 100 characters or fewer.";
}

function validateDateOfBirth(dateOfBirth: string): string | undefined {
  if (!dateOfBirth) return "Enter the date of birth.";
  if (!isRealIsoDate(dateOfBirth)) return "Enter a real date.";

  const today = getTodayIsoDate();
  if (dateOfBirth > today) return "The date of birth can't be in the future.";

  const oldestAllowed = `${Number(today.slice(0, 4)) - MAX_AGE_YEARS}${today.slice(4)}`;
  if (dateOfBirth < oldestAllowed) return `The date of birth can't be more than ${MAX_AGE_YEARS} years ago.`;
}

function validatePhone(phone: string): string | undefined {
  if (!phone) return "Enter a phone number.";
  const digitCount = phone.replace(/\D/g, "").length;
  if (!PHONE_PATTERN.test(phone) || digitCount < 7 || digitCount > 15) {
    return "Enter a phone number with 7 to 15 digits (+, spaces and dashes are allowed).";
  }
}

function validateEmail(email: string | null): string | undefined {
  if (email && (email.length > 254 || !EMAIL_PATTERN.test(email))) {
    return "Enter a valid email address, or leave it empty.";
  }
}

function validatePhoto(photo: File | null): string | undefined {
  if (!photo) return;
  if (!ALLOWED_PHOTO_TYPES.includes(photo.type)) return "The photo must be a JPEG, PNG or WebP image.";
  if (photo.size > MAX_PHOTO_BYTES) return "The photo must be 2 MB or smaller.";
}

// Reads the register / edit form and checks every field. The server is the source of truth;
// the HTML attributes on the form only give quicker feedback.
export function readPatientForm(formData: FormData): PatientFormResult {
  const email = String(formData.get("email") ?? "").trim();
  const values: PatientInput = {
    fullName: String(formData.get("fullName") ?? "").trim(),
    dateOfBirth: String(formData.get("dateOfBirth") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").trim(),
    email: email || null,
  };

  // An empty file input still sends a File with size 0 — treat it as "no photo".
  const photoEntry = formData.get("photo");
  const photo = photoEntry instanceof File && photoEntry.size > 0 ? photoEntry : null;

  const errors: PatientFieldErrors = {
    fullName: validateFullName(values.fullName),
    dateOfBirth: validateDateOfBirth(values.dateOfBirth),
    phone: validatePhone(values.phone),
    email: validateEmail(values.email),
    photo: validatePhoto(photo),
  };
  // Drop the fields that passed, so an empty object means "no errors".
  for (const field of Object.keys(errors) as PatientField[]) {
    if (!errors[field]) delete errors[field];
  }

  return { values, photo, removePhoto: formData.get("removePhoto") === "on", errors };
}
