import { keepErrors, readFile, readOptionalText, readText } from "@/lib/form-data";
import {
  validateDateOfBirth,
  validateFullName,
  validateNationalId,
  validatePhone,
  validateSex,
} from "@/lib/person-validation";
import { validatePhoto } from "@/lib/photo";
import { BLOOD_TYPES, type BloodType, type OwnDetailsInput, type PatientInput, type Sex } from "@/modules/patients/types";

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

function validateAddress(address: string | null): string | undefined {
  if (address && address.length > 255) return "The address must be 255 characters or fewer.";
}

function validateBloodType(bloodType: string | null): string | undefined {
  if (bloodType && !BLOOD_TYPES.includes(bloodType as BloodType)) return "Choose a blood type from the list.";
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

// Reads the details of a patient from any form that has them (register, edit, a patient's own registration).
export function readPatientDetails(formData: FormData): { values: PatientInput; errors: PatientFieldErrors } {
  const values: PatientInput = {
    fullName: readText(formData, "fullName"),
    nationalId: readText(formData, "nationalId"),
    sex: readText(formData, "sex") as Sex | "",
    dateOfBirth: readText(formData, "dateOfBirth"),
    phone: readText(formData, "phone"),
    address: readOptionalText(formData, "address"),
    emergencyPhone: readOptionalText(formData, "emergencyPhone"),
    bloodType: readOptionalText(formData, "bloodType") as BloodType | null,
  };
  const errors = Object.fromEntries(DETAIL_FIELDS.map((field) => [field, checkPatientField(field, values)]));
  return { values, errors: keepErrors<PatientField>(errors) };
}

export type OwnDetailsField = keyof OwnDetailsInput | "photo";
export type OwnDetailsFieldErrors = Partial<Record<OwnDetailsField, string>>;

// Reads the patient's own form: how to reach them, and their photo.
export function readOwnDetailsForm(formData: FormData): { values: OwnDetailsInput; photo: File | null; errors: OwnDetailsFieldErrors } {
  const values: OwnDetailsInput = {
    phone: readText(formData, "phone"),
    address: readOptionalText(formData, "address"),
    emergencyPhone: readOptionalText(formData, "emergencyPhone"),
  };
  const photo = readFile(formData, "photo");
  const errors = keepErrors<OwnDetailsField>({
    phone: validatePhone(values.phone, true),
    emergencyPhone: validatePhone(values.emergencyPhone, false),
    address: validateAddress(values.address),
    photo: validatePhoto(photo),
  });
  return { values, photo, errors };
}

// Reads the staff's register / edit form and checks every field.
export function readPatientForm(formData: FormData): PatientFormResult {
  const { values, errors } = readPatientDetails(formData);
  const photo = readFile(formData, "photo");
  return { values, photo, errors: keepErrors<PatientField>({ photo: validatePhoto(photo), ...errors }) };
}
