import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { updatePatientAction } from "@/modules/patients/actions";
import { getPatientById } from "@/modules/patients/api";
import { PatientDangerZone } from "@/modules/patients/components/PatientDangerZone";
import { PatientForm } from "@/modules/patients/components/PatientForm";
import { getPatientsListUrl, getPatientUrl, parsePage, parsePatientId } from "@/modules/patients/list-url";

type EditPatientViewProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>; // the list page to return to
};

// The whole edit screen. It reads the URL (patient ID, list page to return to), so the page
// renders it inside <Suspense>: that keeps the URL out of the shared App Shell.
export async function EditPatientView({ params, searchParams }: EditPatientViewProps) {
  const [{ id }, listParams] = await Promise.all([params, searchParams]);
  const patientId = parsePatientId(id);
  const patient = patientId ? await getPatientById(patientId) : null;
  if (!patient) notFound();

  const returnPage = parsePage(listParams.page);
  const isFromProfile = listParams.from === "profile";
  const backLink = isFromProfile
    ? { href: getPatientUrl(patient.id), label: `Back to ${patient.fullName}` }
    : { href: getPatientsListUrl({ page: returnPage }), label: "Back to patients" };
  const user = await getCurrentUser();
  // ?photo=failed: the patient was just registered, but the photo upload did not go through.
  const initialErrors =
    listParams.photo === "failed"
      ? { photo: "The patient was registered, but the photo was not saved. Choose it again and save." }
      : {};

  return (
    <PatientForm
      action={updatePatientAction.bind(null, patient.id)}
      submitLabel="Save changes"
      cancelHref={backLink.href}
      header={<PageHeader backLink={backLink} title="Edit patient" />}
      footer={can(user, "deletePatients") && <PatientDangerZone patient={patient} returnPage={returnPage} />}
      initialValues={{
        fullName: patient.fullName,
        nationalId: patient.nationalId,
        sex: patient.sex,
        dateOfBirth: patient.dateOfBirth,
        phone: patient.phone,
        address: patient.address,
        emergencyPhone: patient.emergencyPhone,
        bloodType: patient.bloodType,
      }}
      initialErrors={initialErrors}
      currentPhotoUrl={patient.photoUrl}
      patientId={patient.id}
      returnPage={returnPage}
      returnTo={isFromProfile ? "profile" : undefined}
    />
  );
}
