import { PageHeader } from "@/components/ui/PageHeader";
import { StatusToast } from "@/components/ui/StatusToast";
import { contactDetails } from "@/config/contact";
import { formatDateTime } from "@/lib/dates";
import { isMockMode } from "@/mocks/mode";
import { getUpcomingVisits } from "@/modules/appointments/api";
import { OwnVisits } from "@/modules/appointments/components/OwnVisits";
import { requireAccess } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { getActiveSchedule } from "@/modules/dialysis/api";
import { PatientScheduleSummary } from "@/modules/dialysis/components/PatientScheduleSummary";
import { formatDoctorName } from "@/modules/doctors/types";
import { PatientFiles } from "@/modules/patient-files/components/PatientFiles";
import { getMyFiles, getMyHistory, getMyRecord } from "@/modules/patients/api";
import { PatientBoard } from "@/modules/patients/components/PatientBoard";
import { PatientHistory } from "@/modules/patients/components/PatientHistory";
import { RecordColumns } from "@/modules/patients/components/RecordColumns";

type MyRecordViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?done= after registering or booking
};

// A patient's own area. Whose record it shows comes from the session, never from the address,
// so there is no ID to change into somebody else's. The dialysis schedule is mock mode only: on the
// API the doctor's decisions and the sessions themselves are in the history.
export async function MyRecordView({ searchParams }: MyRecordViewProps) {
  const user = await requireAccess("viewOwnRecord");
  const [{ done, visit }, patient, history, files, schedule, visits] = await Promise.all([
    searchParams,
    getMyRecord(),
    getMyHistory(),
    getMyFiles(),
    isMockMode ? getActiveSchedule(user.id) : null,
    getUpcomingVisits(),
  ]);

  // Notes are written by staff for staff. They are removed here, on the server, so they never
  // reach the patient's browser. Outcomes are written for the patient and stay.
  const ownHistory = history.map((entry) => ({ ...entry, notes: null }));

  const bookedVisit = visits.find(({ id }) => String(id) === visit); // only among their own

  return (
    <>
      <PageHeader title={patient.fullName} />
      {can(user, "bookOwnVisit") && <OwnVisits visits={visits} />}
      <RecordColumns
        board={
          <PatientBoard patient={patient}>
            {schedule && <PatientScheduleSummary schedule={schedule} />}
            <p className="border-t-2 border-field-line pt-5 text-base">
              To correct a detail, call reception on{" "}
              <span className="font-semibold whitespace-nowrap">{contactDetails.phone}</span>.
            </p>
          </PatientBoard>
        }
        history={<PatientHistory entries={ownHistory} links={null} />}
        historyLength={ownHistory.length}
        files={<PatientFiles patientId={patient.id} files={files} canUpload={false} canDelete={false} />}
      />
      {done === "registered" && (
        <StatusToast dismissHref="/my-record">You are registered. Your patient ID is {patient.id}.</StatusToast>
      )}
      {done === "claimed" && (
        <StatusToast dismissHref="/my-record">Your login is ready. Sign in with your email from now on.</StatusToast>
      )}
      {done === "booked" && bookedVisit && (
        <StatusToast dismissHref="/my-record">
          Visit booked: {formatDoctorName(bookedVisit.doctor)}, {formatDateTime(bookedVisit.scheduledAt)}.
        </StatusToast>
      )}
      {done === "moved" && bookedVisit && (
        <StatusToast dismissHref="/my-record">
          Visit moved: {formatDoctorName(bookedVisit.doctor)}, {formatDateTime(bookedVisit.scheduledAt)}.
        </StatusToast>
      )}
      {done === "cancelled" && <StatusToast dismissHref="/my-record">Visit cancelled.</StatusToast>}
    </>
  );
}
