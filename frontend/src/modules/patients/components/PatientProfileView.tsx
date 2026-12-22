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
import { getNewScheduleUrl } from "@/modules/dialysis/urls";
import { getNewOperationUrl } from "@/modules/operations/urls";
import { getPatientFiles } from "@/modules/patient-files/api";
import { PatientFiles } from "@/modules/patient-files/components/PatientFiles";
import { getPatientById, getPatientHistory } from "@/modules/patients/api";
import { PatientBoard } from "@/modules/patients/components/PatientBoard";
import { PatientHistory } from "@/modules/patients/components/PatientHistory";
import type { HistoryLinks } from "@/modules/patients/history";
import { RecordColumns } from "@/modules/patients/components/RecordColumns";
import { getEditPatientUrl, getPatientUrl, parsePatientId } from "@/modules/patients/list-url";

type PatientProfileViewProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?done= after an action
};

const DONE_MESSAGES: Record<string, string> = {
  saved: "Changes saved.",
  login: "Login created. The patient can sign in with their email now.",
  scheduled: "Dialysis schedule created, with every session until the decision's last day.",
};

// Everything about one patient: the record, and their history and files beside it. In mock mode also
// the dialysis schedule and reception's patient login, which the API has no staff endpoints for.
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
    can(user, "viewSchedules") ? getActiveSchedule(patient.id) : null,
    can(user, "createPatientLogin") ? getPatientLoginEmail(patient.id) : null,
    hasHistory ? getPatientFiles(patient.id) : null,
  ]);
  // Only the entries whose page this person can open are links.
  const historyLinks: HistoryLinks = {
    patientId: patient.id,
    kinds: [
      can(user, "viewAppointments") && ("visit" as const),
      can(user, "viewDialysis") && ("session" as const),
      can(user, "viewOperation") && ("operation" as const),
    ].filter((kind) => kind !== false),
    onlyDoctorId: user?.role === "doctor" ? user.id : null,
    bookingTypes: [can(user, "planDialysis") && ("dialysis" as const), can(user, "planOperations") && ("operation" as const)].filter(
      (type) => type !== false,
    ),
  };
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
              <Link href={getNewScheduleUrl(patient.id)} className={getButtonClasses({ variant: "quiet" })}>
                Plan dialysis
              </Link>
            )}
            {can(user, "planOperations") && (
              <Link href={getNewOperationUrl(patient.id)} className={getButtonClasses({ variant: "quiet" })}>
                Plan operation
              </Link>
            )}
          </div>
        }
      />
      {hasHistory ? (
        <RecordColumns
          board={board}
          history={<PatientHistory entries={history} links={historyLinks} />}
          historyLength={history.length}
          files={
            files && (
              <PatientFiles
                patientId={patient.id}
                files={files}
                canUpload={can(user, "uploadPatientFiles")}
                canDelete={can(user, "deletePatientFiles")}
              />
            )
          }
        />
      ) : (
        board
      )}
      {message && <StatusToast dismissHref={getPatientUrl(patient.id)}>{message}</StatusToast>}
    </>
  );
}
