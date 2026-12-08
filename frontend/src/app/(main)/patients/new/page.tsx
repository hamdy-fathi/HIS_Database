import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireStaff } from "@/modules/auth/api";
import { registerPatientAction } from "@/modules/patients/actions";
import { PatientForm } from "@/modules/patients/components/PatientForm";

export const metadata: Metadata = { title: "Register patient" };

export default async function RegisterPatientPage() {
  await requireStaff();

  return (
    <>
      <PageHeader
        backLink={{ href: "/patients", label: "Back to patients" }}
        title="Register patient"
        description="A patient ID is issued automatically when you save."
      />
      <PatientForm action={registerPatientAction} submitLabel="Save patient" cancelHref="/patients" />
    </>
  );
}
