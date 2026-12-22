import { getPatientFigure } from "@/modules/patients/figure";
import type { Patient } from "@/modules/patients/types";

// Made-up records for the landing page, to show what staff see. They are labelled as samples
// there and are not stored anywhere. National IDs start with 99, so they can never be real.
export const SAMPLE_PATIENTS: Patient[] = [
  {
    id: 1048,
    fullName: "Mariam Nabil Farouk",
    nationalId: "99196103141048",
    sex: "female",
    dateOfBirth: "1961-03-14",
    phone: "+20 100 000 1048",
    address: "12 El Nasr St, Tanta",
    emergencyPhone: "+20 111 000 1048",
    bloodType: "A+",
    photoUrl: null,
  },
  {
    id: 1046,
    fullName: "Fatma Abdelrahman Saleh",
    nationalId: "99195211271046",
    sex: "female",
    dateOfBirth: "1952-11-27",
    phone: "+20 100 000 1046",
    address: null,
    emergencyPhone: null,
    bloodType: "B+",
    photoUrl: null,
  },
  {
    id: 1045,
    fullName: "Mahmoud Ibrahim Shaker",
    nationalId: "99194806081045",
    sex: "male",
    dateOfBirth: "1948-06-08",
    phone: "+20 100 000 1045",
    address: "31 El Geish St, Zagazig",
    emergencyPhone: "+20 111 000 1045",
    bloodType: "O-",
    photoUrl: null,
  },
  {
    id: 1044,
    fullName: "Nadia Kamal Mansour",
    nationalId: "99196901191044",
    sex: "female",
    dateOfBirth: "1969-01-19",
    phone: "+20 100 000 1044",
    address: "5 Sidi Gaber St, Alexandria",
    emergencyPhone: "+20 111 000 1044",
    bloodType: "AB+",
    photoUrl: null,
  },
  {
    id: 1041,
    fullName: "Hassan Moustafa Zaki",
    nationalId: "99195712051041",
    sex: "male",
    dateOfBirth: "1957-12-05",
    phone: "+20 100 000 1041",
    address: "3 Corniche St, Aswan",
    emergencyPhone: null,
    bloodType: "B-",
    photoUrl: null,
  },
  {
    id: 1037,
    fullName: "Sherif Nader Iskander",
    nationalId: "99196605211037",
    sex: "male",
    dateOfBirth: "1966-05-21",
    phone: "+20 100 000 1037",
    address: "14 Fouad St, Alexandria",
    emergencyPhone: null,
    bloodType: null,
    photoUrl: null,
  },
];

// The landing page's record chart: one complete record and two with gaps.
export const SAMPLE_RECORDS = [SAMPLE_PATIENTS[0], SAMPLE_PATIENTS[1], SAMPLE_PATIENTS[5]];

// The same samples as people in the landing page's waiting room, drawn like real patients are.
export const SAMPLE_SEATS = SAMPLE_PATIENTS.slice(0, 5).map((patient) => ({
  id: patient.id,
  firstName: patient.fullName.split(" ")[0],
  figure: getPatientFigure(patient),
}));
