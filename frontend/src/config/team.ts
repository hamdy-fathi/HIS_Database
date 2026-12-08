// The students building HIS, shown in the landing page's team section.
// Photos live in public/, named by first name.
export type TeamRole = "Frontend" | "Backend";

export const team: { name: string; role: TeamRole; photo: string }[] = [
  { name: "David Amir", role: "Frontend", photo: "/David.jpeg" },
  { name: "Hamdy Ahmed", role: "Backend", photo: "/Hamdy.jpeg" },
  { name: "Karim Elsayed", role: "Backend", photo: "/Karim.jpeg" },
  { name: "Mohamed Abdelrazek", role: "Frontend", photo: "/Mohamed.jpeg" },
];
