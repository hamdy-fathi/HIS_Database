import { BLOOD_TYPES, type BloodType, type PatientInput, type Sex } from "@/modules/patients/types";

export type PatientField =
  | "fullName"
  | "nationalId"
  | "sex"
  | "dateOfBirth"
  | "phone"
  | "address"
  | "emergencyPhone"
  | "bloodType"
  | "photo";
export type PatientFieldErrors = Partial<Record<PatientField, string>>;

type PatientFormResult = {
  values: PatientInput;
  photo: File | null;
  errors: PatientFieldErrors;
};

// The same rules as the API (backend/docs/api-endpoints.md, "Field rules"), checked here first
// so staff get friendly messages. The API checks again and its messages are shown too.
export const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB
const OLDEST_BIRTH_DATE = "1900-01-01";
const NATIONAL_ID_PATTERN = /^\d{14}$/;
const PHONE_PATTERN = /^\+?[\d\s()-]+$/;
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
  if (fullName.length > 150) return "The name must be 150 characters or fewer.";
}

function validateNationalId(nationalId: string): string | undefined {
  if (!NATIONAL_ID_PATTERN.test(nationalId)) return "The national ID must be exactly 14 digits.";
}

function validateSex(sex: string): string | undefined {
  if (sex !== "male" && sex !== "female") return "Choose male or female.";
}

function validateDateOfBirth(dateOfBirth: string): string | undefined {
  if (!dateOfBirth) return "Enter the date of birth.";
  if (!isRealIsoDate(dateOfBirth)) return "Enter a real date.";
  if (dateOfBirth > getTodayIsoDate()) return "The date of birth can't be in the future.";
  if (dateOfBirth < OLDEST_BIRTH_DATE) return "The date of birth must be on or after 1 Jan 1900.";
}

// Required phone, or the optional emergency phone when it is filled in.
function validatePhone(phone: string | null, isRequired: boolean): string | undefined {
  if (!phone) return isRequired ? "Enter a phone number." : undefined;
  const digitCount = phone.replace(/\D/g, "").length;
  if (!PHONE_PATTERN.test(phone) || digitCount < 7 || digitCount > 15) {
    return "Enter a phone number with 7 to 15 digits (+, spaces and dashes are allowed).";
  }
}

function validateAddress(address: string | null): string | undefined {
  if (address && address.length > 255) return "The address must be 255 characters or fewer.";
}

function validateBloodType(bloodType: string | null): string | undefined {
  if (bloodType && !BLOOD_TYPES.includes(bloodType as BloodType)) return "Choose a blood type from the list.";
}

function validatePhoto(photo: File | null): string | undefined {
  if (!photo) return;
  if (!ALLOWED_PHOTO_TYPES.includes(photo.type)) return "The photo must be a JPEG, PNG or WebP image.";
  if (photo.size > MAX_PHOTO_BYTES) return "The photo must be 5 MB or smaller.";
}

export type PatientDetailField = Exclude<PatientField, "photo">;
const DETAIL_FIELDS: PatientDetailField[] = [
  "fullName",
  "nationalId",
  "sex",
  "dateOfBirth",
  "phone",
  "address",
  "emergencyPhone",
  "bloodType",
];

// One detail's problem, or undefined when it is fine. The form also uses it while staff type,
// to fill in the record kidney (see record.ts).
export function checkPatientField(field: PatientDetailField, values: PatientInput): string | undefined {
  switch (field) {
    case "fullName":
      return validateFullName(values.fullName);
    case "nationalId":
      return validateNationalId(values.nationalId);
    case "sex":
      return validateSex(values.sex);
    case "dateOfBirth":
      return validateDateOfBirth(values.dateOfBirth);
    case "phone":
      return validatePhone(values.phone, true);
    case "address":
      return validateAddress(values.address);
    case "emergencyPhone":
      return validatePhone(values.emergencyPhone, false);
    case "bloodType":
      return validateBloodType(values.bloodType);
  }
}

// Reads a text field; an empty optional field becomes null, as the API expects.
function readText(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

// Reads the register / edit form and checks every field.
export function readPatientForm(formData: FormData): PatientFormResult {
  const values: PatientInput = {
    fullName: readText(formData, "fullName"),
    nationalId: readText(formData, "nationalId"),
    sex: readText(formData, "sex") as Sex | "",
    dateOfBirth: readText(formData, "dateOfBirth"),
    phone: readText(formData, "phone"),
    address: readText(formData, "address") || null,
    emergencyPhone: readText(formData, "emergencyPhone") || null,
    bloodType: (readText(formData, "bloodType") || null) as BloodType | null,
  };

  // An empty file input still sends a File with size 0 — treat it as "no photo".
  const photoEntry = formData.get("photo");
  const photo = photoEntry instanceof File && photoEntry.size > 0 ? photoEntry : null;

  const errors: PatientFieldErrors = { photo: validatePhoto(photo) };
  for (const field of DETAIL_FIELDS) errors[field] = checkPatientField(field, values);
  // Drop the fields that passed, so an empty object means "no errors".
  for (const field of Object.keys(errors) as PatientField[]) {
    if (!errors[field]) delete errors[field];
  }

  return { values, photo, errors };
}
