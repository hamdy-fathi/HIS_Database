import { PageHeader } from "@/components/ui/PageHeader";
import { parseId } from "@/lib/form-data";
import { getDoctors } from "@/modules/doctors/api";
import { OperationForm } from "@/modules/operations/components/OperationForm";
import { getPatientById } from "@/modules/patients/api";
import { getPatientUrl } from "@/modules/patients/list-url";

type NewOperationViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?patient=
};

export async function NewOperationView({ searchParams }: NewOperationViewProps) {
  const patientId = parseId((await searchParams).patient);
  const [patient, doctors] = await Promise.all([patientId ? getPatientById(patientId) : null, getDoctors()]);
  const backLink = patient
    ? { href: getPatientUrl(patient.id), label: `Back to ${patient.fullName}` }
    : { href: "/operations", label: "Back to operations" };

  return (
    <>
      <PageHeader backLink={backLink} title="Add operation" />
      <OperationForm
        operation={null}
        patient={patient && { id: patient.id, fullName: patient.fullName, sex: patient.sex, photoUrl: patient.photoUrl }}
        doctors={doctors}
        cancelHref={backLink.href}
      />
    </>
  );
}
