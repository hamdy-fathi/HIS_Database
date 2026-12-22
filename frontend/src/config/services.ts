import { contactDetails } from "@/config/contact";

// What the department does, on the home page's directory board.
export const services: { name: string; description: string; when: string }[] = [
  {
    name: "Consultations",
    description: "A kidney doctor sees you, reads your results and agrees the next step with you.",
    when: contactDetails.visitHours,
  },
  {
    name: "Dialysis",
    description: "Sessions of about four hours, on the same days every week, with the same team around you.",
    when: contactDetails.dialysisHours,
  },
  {
    name: "Operations",
    description: "Fistulas, catheters and biopsies, planned with the doctor who already treats you.",
    when: "By appointment",
  },
  {
    name: "Follow-up",
    description: "After each visit the doctor writes down what was decided, and you can read it in your own record.",
    when: "By appointment",
  },
];
