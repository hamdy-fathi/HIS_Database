import type { Patient } from "@/modules/patients/types";

const seedPatients: Patient[] = [
  { id: 1001, fullName: "Mariam Nabil", dateOfBirth: "1999-05-17", phone: "+20 100 123 4501", email: "mariam@example.test", photoUrl: null },
  { id: 1002, fullName: "Omar Youssef", dateOfBirth: "1987-02-03", phone: "+20 100 123 4502", email: "omar@example.test", photoUrl: null },
  { id: 1003, fullName: "Nour Hassan", dateOfBirth: "1992-11-21", phone: "+20 100 123 4503", email: null, photoUrl: null },
  { id: 1004, fullName: "Ahmed Saleh", dateOfBirth: "1975-07-09", phone: "+20 100 123 4504", email: "ahmed@example.test", photoUrl: null },
  { id: 1005, fullName: "Salma Fathy", dateOfBirth: "2001-01-30", phone: "+20 100 123 4505", email: "salma@example.test", photoUrl: null },
  { id: 1006, fullName: "Karim Adel", dateOfBirth: "1968-09-14", phone: "+20 100 123 4506", email: null, photoUrl: null },
  { id: 1007, fullName: "Hana Mostafa", dateOfBirth: "1995-04-02", phone: "+20 100 123 4507", email: "hana@example.test", photoUrl: null },
  { id: 1008, fullName: "Youssef Ibrahim", dateOfBirth: "1983-12-25", phone: "+20 100 123 4508", email: "youssef@example.test", photoUrl: null },
  { id: 1009, fullName: "Laila Mahmoud", dateOfBirth: "2010-06-18", phone: "+20 100 123 4509", email: null, photoUrl: null },
  { id: 1010, fullName: "Tarek Samir", dateOfBirth: "1959-03-11", phone: "+20 100 123 4510", email: "tarek@example.test", photoUrl: null },
  { id: 1011, fullName: "Dina Ashraf", dateOfBirth: "1990-08-07", phone: "+20 100 123 4511", email: "dina@example.test", photoUrl: null },
  { id: 1012, fullName: "Mohamed Ali", dateOfBirth: "1978-10-29", phone: "+20 100 123 4512", email: null, photoUrl: null },
  { id: 1013, fullName: "Rana Khaled", dateOfBirth: "1998-02-14", phone: "+20 100 123 4513", email: "rana@example.test", photoUrl: null },
  { id: 1014, fullName: "Hossam Gamal", dateOfBirth: "1985-05-05", phone: "+20 100 123 4514", email: "hossam@example.test", photoUrl: null },
  { id: 1015, fullName: "Yasmin Reda", dateOfBirth: "2004-09-23", phone: "+20 100 123 4515", email: null, photoUrl: null },
  { id: 1016, fullName: "Sherif Magdy", dateOfBirth: "1971-01-16", phone: "+20 100 123 4516", email: "sherif@example.test", photoUrl: null },
  { id: 1017, fullName: "Farida Lotfy", dateOfBirth: "1993-07-27", phone: "+20 100 123 4517", email: "farida@example.test", photoUrl: null },
  { id: 1018, fullName: "Amr Zaki", dateOfBirth: "1966-04-19", phone: "+20 100 123 4518", email: null, photoUrl: null },
  { id: 1019, fullName: "Nada Sherif", dateOfBirth: "2000-12-01", phone: "+20 100 123 4519", email: "nada@example.test", photoUrl: null },
  { id: 1020, fullName: "Mostafa Kamal", dateOfBirth: "1981-03-08", phone: "+20 100 123 4520", email: "mostafa@example.test", photoUrl: null },
  { id: 1021, fullName: "Aya Tawfik", dateOfBirth: "1996-10-10", phone: "+20 100 123 4521", email: null, photoUrl: null },
  { id: 1022, fullName: "Khaled Mansour", dateOfBirth: "1974-06-22", phone: "+20 100 123 4522", email: "khaled@example.test", photoUrl: null },
  { id: 1023, fullName: "Mona Fouad", dateOfBirth: "1989-11-03", phone: "+20 100 123 4523", email: "mona@example.test", photoUrl: null },
  { id: 1024, fullName: "Hassan Wahba", dateOfBirth: "1962-08-15", phone: "+20 100 123 4524", email: null, photoUrl: null },
  { id: 1025, fullName: "Jana Farouk", dateOfBirth: "2007-02-26", phone: "+20 100 123 4525", email: "jana@example.test", photoUrl: null },
];

type MockPatientStore = {
  patients: Patient[];
  nextId: number; // only grows, so a deleted patient's ID is never reused
};

// Kept on globalThis so dev hot reloads don't reset the data.
const globalStore = globalThis as typeof globalThis & { mockPatientStore?: MockPatientStore };
export const mockPatientStore = (globalStore.mockPatientStore ??= {
  patients: seedPatients,
  nextId: 1026,
});
