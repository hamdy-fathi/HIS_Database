import type { Patient } from "@/modules/patients/types";

// Made-up records for the landing page's previews, to show what staff see.
// They are labelled as examples there and are not stored anywhere.
export const SAMPLE_PATIENTS: Patient[] = [
  {
    id: 1025,
    fullName: "Jana Farouk",
    nationalId: "30702260102520",
    sex: "female",
    dateOfBirth: "2007-02-26",
    phone: "01001234525",
    address: null,
    emergencyPhone: null,
    bloodType: "B+",
    photoUrl: null,
  },
  {
    id: 1024,
    fullName: "Hassan Wahba",
    nationalId: "26208150102412",
    sex: "male",
    dateOfBirth: "1962-08-15",
    phone: "01001234524",
    address: null,
    emergencyPhone: null,
    bloodType: "O+",
    photoUrl: null,
  },
  {
    id: 1023,
    fullName: "Mona Fouad",
    nationalId: "28911030102322",
    sex: "female",
    dateOfBirth: "1989-11-03",
    phone: "01001234523",
    address: "14 Nile Street, Dokki, Giza",
    emergencyPhone: "01229876543",
    bloodType: "O+",
    photoUrl: null,
  },
  {
    id: 1022,
    fullName: "Khaled Mansour",
    nationalId: "27406220102219",
    sex: "male",
    dateOfBirth: "1974-06-22",
    phone: "01001234522",
    address: null,
    emergencyPhone: null,
    bloodType: "A-",
    photoUrl: null,
  },
  {
    id: 1021,
    fullName: "Aya Tawfik",
    nationalId: "29610100102125",
    sex: "female",
    dateOfBirth: "1996-10-10",
    phone: "01001234521",
    address: null,
    emergencyPhone: null,
    bloodType: null,
    photoUrl: null,
  },
];

// The newest sample patient (the one "just registered") and the one shown in full.
export const [NEWEST_SAMPLE_PATIENT, , FULL_SAMPLE_PATIENT] = SAMPLE_PATIENTS;
