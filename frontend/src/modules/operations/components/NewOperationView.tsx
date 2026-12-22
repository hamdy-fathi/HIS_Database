import { io } from "next/cache";
import { PageHeader } from "@/components/ui/PageHeader";
import { addDays, getHospitalDate } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { isMockMode } from "@/mocks/mode";
import { MAX_BOOKING_DAYS_AHEAD } from "@/modules/appointments/api";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { getDoctors } from "@/modules/doctors/api";
import { DecisionOperationForm } from "@/modules/operations/components/DecisionOperationForm";
import { OperationForm } from "@/modules/operations/components/OperationForm";
import { getPatientById } from "@/modules/patients/api";
import { getPatientUrl } from "@/modules/patients/list-url";

type NewOperationViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?patient= &decision= (the API)
};

// Mock mode types the whole operation in; the API makes it from a doctor's operation decision.
export async function NewOperationView({ searchParams }: NewOperationViewProps) {
  const params = await searchParams;
  const patientId = parseId(params.patient);
  const [user, patient, doctors] = await Promise.all([
    getCurrentUser(),
    patientId ? getPatientById(patientId) : null,
    isMockMode ? getDoctors() : [],
  ]);
  const backLink = patient
    ? { href: getPatientUrl(patient.id), label: `Back to ${patient.fullName}` }
    : can(user, "viewOperations")
      ? { href: "/operations", label: "Back to operations" }
      : { href: "/patients", label: "Back to patients" }; // the API has no operations list
  const chosen = patient && { id: patient.id, fullName: patient.fullName };
  await io(); // "now" belongs to this request, not to a prerender
  const today = getHospitalDate(new Date());

  return (
    <>
      <PageHeader backLink={backLink} title={isMockMode ? "Add operation" : "Book operation"} />
      {isMockMode ? (
        <OperationForm operation={null} patient={chosen} doctors={doctors} cancelHref={backLink.href} />
      ) : (
        <DecisionOperationForm
          patient={chosen}
          decisionId={parseId(params.decision)}
          today={today}
          lastDay={addDays(today, MAX_BOOKING_DAYS_AHEAD)}
          cancelHref={backLink.href}
        />
      )}
    </>
  );
}
