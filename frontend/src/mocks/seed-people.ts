import { addDays, toTimestamp } from "@/lib/dates";
import { DEMO_PASSWORD, demoAccounts } from "@/mocks/demo-accounts";
import type { AuthAccountRow, DoctorRow, MockDatabase, PatientRow, UserRow } from "@/mocks/tables";

// Made-up people. National IDs start with 99 and phone numbers are 100 000 xxxx, so none can be real.
function toNationalId(birthDate: string, userId: number): string {
  return `99${birthDate.replaceAll("-", "")}${String(userId).padStart(4, "0")}`;
}

type Person = [fullName: string, sex: UserRow["sex"], birthDate: string];

const EMPLOYEES: Person[] = [
  ["Salma Hisham Rashad", "female", "1979-04-11"],
  ["Hala Mostafa Nassar", "female", "1976-09-23"],
  ["Tarek Samir Helmy", "male", "1981-01-30"],
  ["Yasmine Adel Fouad", "female", "1985-06-17"],
  ["Amr Khaled Badawy", "male", "1973-12-02"],
  ["Rania Ashraf Selim", "female", "1988-03-08"],
  ["Mona Adel Sabry", "female", "1992-07-14"],
  ["Karim Wael Hosny", "male", "1990-10-05"],
  ["Nourhan Tamer Aziz", "female", "1996-02-26"],
];

const DOCTORS: Omit<DoctorRow, "user_id" | "salary">[] = [
  {
    specialty: "Nephrology",
    bio: "Sees new referrals and people living with chronic kidney disease. Runs the Saturday clinic for patients preparing for dialysis.",
    is_manager: true,
    google_calendar_id: "hala.nassar.demo@calendar.example",
  },
  {
    specialty: "Dialysis medicine",
    bio: "Plans dialysis schedules and looks after the treatment room. Reviews every patient's dry weight once a month.",
    is_manager: false,
    google_calendar_id: "tarek.helmy.demo@calendar.example",
  },
  {
    specialty: "Transplant nephrology",
    bio: "Follows patients before and after a kidney transplant, with the family in the room whenever they want to be.",
    is_manager: false,
    google_calendar_id: "yasmine.fouad.demo@calendar.example",
  },
  {
    specialty: "Vascular access surgery",
    bio: "Creates and repairs the fistulas and catheters that dialysis depends on.",
    is_manager: false,
    google_calendar_id: "amr.badawy.demo@calendar.example",
  },
  {
    specialty: "Paediatric nephrology",
    bio: "Looks after children with kidney conditions, from the first test to the hand-over to adult care.",
    is_manager: false,
    google_calendar_id: null, // shows the "no calendar linked" state
  },
];

const PATIENTS: [...Person, address: string | null, bloodType: PatientRow["blood_type"]][] = [
  ["Samir Fathy Metwally", "male", "1955-02-19", "8 El Tahrir St, Damanhour", "O+"],
  ["Amal Hussein Barakat", "female", "1963-08-04", "21 Saad Zaghloul St, Tanta", "A+"],
  ["Gamal Ezzat Rizk", "male", "1959-11-12", "4 El Bahr St, Mansoura", "B+"],
  ["Hoda Sayed Amin", "female", "1971-05-28", "17 El Gomhoria St, Zagazig", "O+"],
  ["Ibrahim Lotfy Gaber", "male", "1948-01-07", "2 Port Said St, Ismailia", "A-"],
  ["Magda Riad Botros", "female", "1957-10-15", "33 Khalifa St, Assiut", "AB+"],
  ["Ashraf Nabil Darwish", "male", "1968-06-21", null, "B+"],
  ["Sahar Magdy Taha", "female", "1980-12-09", "9 El Nozha St, Cairo", "O-"],
  ["Wael Hamdy Soliman", "male", "1974-03-26", "12 Faisal St, Giza", "A+"],
  ["Karima Fouad Ghali", "female", "1951-07-02", "6 El Horreya Ave, Alexandria", "O+"],
  ["Yousef Emad Hegazy", "male", "2014-09-18", "28 Makram Ebeid St, Cairo", "B+"],
  ["Nagwa Shaker Tawfik", "female", "1966-04-13", "15 Omar Effendi St, Sohag", "A+"],
  ["Hassan Moustafa Zaki", "male", "1957-12-05", "3 Corniche St, Aswan", "B-"],
  ["Laila Hatem Nour", "female", "2016-01-24", "40 El Haram St, Giza", null],
  ["Adel Mounir Khalil", "male", "1962-08-30", "11 El Mahatta St, Beni Suef", "O+"],
  ["Sherif Nader Iskander", "male", "1966-05-21", "14 Fouad St, Alexandria", null],
  ["Nadia Kamal Mansour", "female", "1969-01-19", "5 Sidi Gaber St, Alexandria", "AB+"],
  ["Rasha Anwar Sultan", "female", "1983-10-10", "7 El Galaa St, Minya", "A+"],
  ["Mahmoud Ibrahim Shaker", "male", "1961-06-08", "31 El Geish St, Zagazig", "O-"],
  ["Fatma Abdelrahman Saleh", "female", "1952-11-27", null, "B+"],
  ["Tamer Osama Refaat", "male", "1978-02-14", "19 El Mansheya St, Tanta", "A+"],
  ["Dalia Ehab Morsi", "female", "1987-07-31", "22 Abbas El Akkad St, Cairo", "O+"],
  ["Mostafa Reda Ismail", "male", "1970-09-06", "10 El Salam St, Fayoum", null],
  ["Heba Galal Mahdy", "female", "1990-03-17", null, "A-"],
  ["Khaled Atef Younes", "male", "1964-12-22", "26 El Nil St, Qena", "B+"],
  ["Mariam Nabil Farouk", "female", "1981-03-14", "12 El Nasr St, Tanta", "A+"],
];

const FIRST_PATIENT_ID = 1001;

type PeopleTables = Pick<MockDatabase, "users" | "auth_accounts" | "patients" | "doctors" | "staff">;

export function seedPeople(today: string): PeopleTables {
  const employees: UserRow[] = EMPLOYEES.map(([fullName, sex, birthDate], index) => {
    const id = index + 1;
    return {
      id,
      role: id === 1 ? "admin" : id <= 6 ? "doctor" : "staff",
      full_name: fullName,
      nid: toNationalId(birthDate, id),
      sex,
      birth_date: birthDate,
      phone: `+20 100 000 ${String(id).padStart(4, "0")}`,
      photo_key: null,
      created_at: toTimestamp(addDays(today, -400), "09:00"),
    };
  });

  const patientUsers: UserRow[] = PATIENTS.map(([fullName, sex, birthDate], index) => {
    const id = FIRST_PATIENT_ID + index;
    return {
      id,
      role: "patient",
      full_name: fullName,
      nid: toNationalId(birthDate, id),
      sex,
      birth_date: birthDate,
      phone: `+20 100 000 ${id}`,
      photo_key: null,
      // The three newest arrived this week and have no history yet.
      created_at: toTimestamp(addDays(today, index >= PATIENTS.length - 3 ? index - PATIENTS.length : -220 + index), "10:00"),
    };
  });

  const auth_accounts: AuthAccountRow[] = employees.map((user) => ({
    user_id: user.id,
    email: `${user.full_name.split(" ")[0].toLowerCase()}@his.example`,
    password: DEMO_PASSWORD,
    is_active: true,
  }));
  for (const account of demoAccounts) {
    const existing = auth_accounts.find((row) => row.user_id === account.userId);
    if (existing) existing.email = account.email;
    else auth_accounts.push({ user_id: account.userId, email: account.email, password: DEMO_PASSWORD, is_active: true });
  }

  return {
    users: [...employees, ...patientUsers],
    auth_accounts,
    patients: PATIENTS.map(([, , , address, bloodType], index) => ({
      user_id: FIRST_PATIENT_ID + index,
      address,
      emergency_phone: index % 5 === 3 ? null : `+20 111 000 ${FIRST_PATIENT_ID + index}`,
      blood_type: bloodType,
      registered_by_id: 7 + (index % 3),
    })),
    doctors: DOCTORS.map((doctor, index) => ({ ...doctor, user_id: index + 2, salary: `${42000 - index * 2500}.00` })),
    staff: [7, 8, 9].map((userId) => ({ user_id: userId, salary: `${13000 - (userId - 7) * 500}.00` })),
  };
}
