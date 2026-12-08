import { io } from "next/cache";
import { formatAge } from "@/modules/patients/format";

type PatientAgeProps = {
  dateOfBirth: string;
};

// "27 years". Reading today's date is request-time work (Cache Components), so io() comes first
// and this component must be rendered inside a <Suspense> boundary.
export async function PatientAge({ dateOfBirth }: PatientAgeProps) {
  await io();
  return <>{formatAge(dateOfBirth, new Date())}</>;
}
