import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { updatePatientAction } from "@/modules/patients/actions";
import { getPatientById } from "@/modules/patients/api";
import { PatientDangerZone } from "@/modules/patients/components/PatientDangerZone";
import { PatientForm } from "@/modules/patients/components/PatientForm";
import { PatientPlate } from "@/modules/patients/components/PatientPlate";
import { getPatientsListUrl, parsePage, parseQuery } from "@/modules/patients/list-url";

type EditPatientViewProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>; // the list page to return to
};

// The whole edit screen. It reads the URL (patient ID, list page to return to), so the page
// renders it inside <Suspense>: that keeps the URL out of the shared App Shell.
export async function EditPatientView({ params, searchParams }: EditPatientViewProps) {
  const [{ id }, listParams] = await Promise.all([params, searchParams]);
  const patientId = Number(id);
  const patient = Number.isInteger(patientId) ? await getPatientById(patientId) : null;
  if (!patient) notFound();

  const returnPage = parsePage(listParams.page);
  const returnQuery = parseQuery(listParams.q);
  const listUrl = getPatientsListUrl({ page: returnPage, query: returnQuery });

  return (
    <>
      <PageHeader backLink={{ href: listUrl, label: "Back to patients" }} title="Edit patient" />
      <PatientPlate patient={patient} showAge className="mb-8" />
      <PatientForm
        action={updatePatientAction.bind(null, patient.id)}
        submitLabel="Save changes"
        cancelHref={listUrl}
        initialValues={{
          fullName: patient.fullName,
          dateOfBirth: patient.dateOfBirth,
          phone: patient.phone,
          email: patient.email,
        }}
        currentPhotoUrl={patient.photoUrl}
        returnPage={returnPage}
        returnQuery={returnQuery}
        recordName={patient.fullName}
      />
      <PatientDangerZone patient={patient} returnPage={returnPage} returnQuery={returnQuery} />
    </>
  );
}
