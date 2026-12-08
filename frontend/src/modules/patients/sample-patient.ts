import type { Patient } from "@/modules/patients/types";

// A made-up record shown on the landing page to demonstrate what staff see.
// It is labelled "Sample record" there and is not stored anywhere.
export const SAMPLE_PATIENT: Patient = {
  id: 1001,
  fullName: "Mariam Nabil",
  dateOfBirth: "1999-05-17",
  phone: "+20 100 123 4501",
  email: "mariam@example.test",
  photoUrl: null,
};
