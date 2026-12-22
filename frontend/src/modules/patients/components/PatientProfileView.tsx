import Link from "next/link";
import { notFound } from "next/navigation";
import { getButtonClasses } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusToast } from "@/components/ui/StatusToast";
import { getBookingUrl } from "@/modules/appointments/list-url";
import { getCurrentUser, getPatientLoginEmail } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { getActiveSchedule } from "@/modules/dialysis/api";
import { PatientScheduleSummary } from "@/modules/dialysis/components/PatientScheduleSummary";
import { getPatientFiles } from "@/modules/patient-files/api";
import { PatientFiles } from "@/modules/patient-files/components/PatientFiles";
import { getPatientById, getPatientHistory } from "@/modules/patients/api";
import { PatientBoard } from "@/modules/patients/components/PatientBoard";
import { PatientHistory } from "@/modules/patients/components/PatientHistory";
import { RecordColumns } from "@/modules/patients/components/RecordColumns";
import { getEditPatientUrl, getPatientUrl, parsePatientId } from "@/modules/patients/list-url";

type PatientProfileViewProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?done= after an action
};

const DONE_MESSAGES: Record<string, string> = {
  saved: "Changes saved.",
  login: "Login created. The patient can sign in with their email now.",
};

// Everything about one patient: the record, and the visits beside it. In mock mode also the dialysis
// schedule, operations, files and reception's patient login, which the API has no staff endpoints for.
// On the API a patient gets their own login on the sign-in page, so the board says so instead.
export async function PatientProfileView({ params, searchParams }: PatientProfileViewProps) {
  const [{ id }, { done }] = await Promise.all([params, searchParams]);
  const patientId = parsePatientId(id);
  const patient = patientId ? await getPatientById(patientId) : null;
  if (!patient) notFound();

  const user = await getCurrentUser();
  const hasHistory = can(user, "viewAppointments");
  const [history, schedule, loginEmail, files] = await Promise.all([
    hasHistory ? getPatientHistory(patient.id) : [],
    can(user, "viewDialysis") ? getActiveSchedule(patient.id) : null,
    can(user, "createPatientLogin") ? getPatientLoginEmail(patient.id) : null,
    can(user, "editPatientFiles") ? getPatientFiles(patient.id) : null,
  ]);
  const message = DONE_MESSAGES[String(done)];
  const linkClasses = "font-semibold text-ink underline decoration-field-line hover:decoration-ink";

  const board = (
    <PatientBoard patient={patient} isWide={!hasHistory}>
      {schedule && <PatientScheduleSummary schedule={schedule} isLinked />}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t-2 border-field-line pt-5">
        <Link href={getEditPatientUrl(patient.id, { fromProfile: true })} className={getButtonClasses({ variant: "quiet" })}>
          Edit details
        </Link>
        {can(user, "createPatientLogin") ? (
          loginEmail ? (
            <p className="min-w-0 text-base wrap-anywhere text-muted">Signs in as {loginEmail}</p>
          ) : (
            <Link href={`/patients/${patient.id}/account`} className={linkClasses}>
              Create patient login
            </Link>
          )
        ) : (
          <p className="min-w-0 flex-[1_1_16rem] text-base text-muted">
            The patient gets their own login on the sign-in page, with their national ID and the phone on file.
          </p>
        )}
      </div>
    </PatientBoard>
  );

  return (
    <>
      <PageHeader
        backLink={{ href: "/patients", label: "Back to patients" }}
        title={patient.fullName}
        actions={
          <div className="flex flex-wrap gap-3">
            {can(user, "bookAppointments") && (
              <Link href={getBookingUrl({ patientId: patient.id })} className={getButtonClasses()}>
                Book visit
              </Link>
            )}
            {can(user, "planDialysis") && !schedule && (
              <Link href={`/dialysis/schedules/new?patient=${patient.id}`} className={getButtonClasses({ variant: "quiet" })}>
                Plan dialysis
              </Link>
            )}
            {can(user, "editOperations") && (
              <Link href={`/operations/new?patient=${patient.id}`} className={getButtonClasses({ variant: "quiet" })}>
                Plan operation
              </Link>
            )}
          </div>
        }
      />
      {hasHistory ? (
        <RecordColumns
          board={board}
          history={<PatientHistory entries={history} isLinked />}
          historyLength={history.length}
          files={files && <PatientFiles patientId={patient.id} files={files} canEdit />}
        />
      ) : (
        board
      )}
      {message && <StatusToast dismissHref={getPatientUrl(patient.id)}>{message}</StatusToast>}
    </>
  );
}
