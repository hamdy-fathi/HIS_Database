import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { getPatientLoginEmail } from "@/modules/auth/api";
import { PatientLoginForm } from "@/modules/auth/components/PatientLoginForm";
import { getPatientById } from "@/modules/patients/api";
import { PatientBoard } from "@/modules/patients/components/PatientBoard";
import { getPatientUrl, parsePatientId } from "@/modules/patients/list-url";

type PatientAccountViewProps = {
  params: Promise<{ id: string }>;
};

// Reception makes a login for a patient who is already on file: who it is first, to be checked, then
// the login.
export async function PatientAccountView({ params }: PatientAccountViewProps) {
  const patientId = parsePatientId((await params).id);
  const patient = patientId ? await getPatientById(patientId) : null;
  if (!patient) notFound();
  if (await getPatientLoginEmail(patient.id)) redirect(getPatientUrl(patient.id)); // one login each

  return (
    <>
      <PageHeader
        backLink={{ href: getPatientUrl(patient.id), label: `Back to ${patient.fullName}` }}
        title="Create patient login"
        description={`For ${patient.fullName}, ID ${patient.id}.`}
      />
      <div className="flex animate-rise flex-col gap-8">
        <PatientBoard patient={patient} isWide />
        <p>Check the details against the patient&apos;s ID card first. This login opens their whole medical history.</p>
        <PatientLoginForm patientId={patient.id} />
      </div>
    </>
  );
}
