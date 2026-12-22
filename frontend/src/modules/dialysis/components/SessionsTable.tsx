import { DataTable, type Column } from "@/components/ui/DataTable";
import { PersonPhoto } from "@/components/ui/PersonPhoto";
import { RowLink } from "@/components/ui/RowLink";
import { formatWeekdayDate } from "@/lib/dates";
import { SessionStatusTag } from "@/modules/dialysis/components/SessionStatusTag";
import type { DialysisSession } from "@/modules/dialysis/types";
import { getSessionUrl } from "@/modules/dialysis/urls";
import { formatDoctorName } from "@/modules/doctors/types";

type SessionsTableProps = {
  sessions: DialysisSession[];
  today: string;
  hidePatient?: boolean; // on a schedule's own page every session has the same patient
  emptyState: React.ReactNode;
};

// One row per session, with what was measured once it is recorded. A click opens the record form.
export function SessionsTable({ sessions, today, hidePatient = false, emptyState }: SessionsTableProps) {
  const getDateLabel = (session: DialysisSession) => (session.sessionDate === today ? "Today" : formatWeekdayDate(session.sessionDate));

  const columns: Column<DialysisSession>[] = [
    {
      header: "When",
      className: hidePatient ? "whitespace-nowrap" : "w-px whitespace-nowrap",
      cell: (session) => (
        <div className="leading-tight">
          <p className="font-display text-xl font-bold">{session.plannedTime}</p>
          {hidePatient ? (
            <RowLink href={getSessionUrl(session.id, session.sessionDate)}>
              {getDateLabel(session)}
            </RowLink>
          ) : (
            <p className="text-base text-muted">{getDateLabel(session)}</p>
          )}
        </div>
      ),
    },
    {
      header: "Patient",
      cell: ({ id, sessionDate, patient }) => (
        <div className="flex items-center gap-3.5">
          <PersonPhoto photoUrl={patient?.photoUrl ?? null} name={patient?.fullName ?? "Deleted"} className="max-sm:hidden" />
          <div className="leading-tight">
            <RowLink href={getSessionUrl(id, sessionDate)}>{patient?.fullName ?? "Deleted patient record"}</RowLink>
            {patient && <p className="text-base text-muted">ID {patient.id}</p>}
          </div>
        </div>
      ),
    },
    { header: "Doctor", className: "hidden xl:table-cell", cell: (session) => formatDoctorName(session.doctor) },
    {
      header: "Weight",
      className: "hidden whitespace-nowrap md:table-cell",
      cell: (session) =>
        session.preWeightKg === null ? <Missing /> : `${session.preWeightKg} to ${session.postWeightKg} kg`,
    },
    {
      header: "Blood pressure",
      className: "hidden whitespace-nowrap lg:table-cell",
      cell: (session) =>
        session.preBpSystolic === null ? (
          <Missing />
        ) : (
          `${session.preBpSystolic}/${session.preBpDiastolic} to ${session.postBpSystolic}/${session.postBpDiastolic}`
        ),
    },
    {
      header: "Fluid removed",
      className: "hidden whitespace-nowrap lg:table-cell",
      cell: (session) => (session.fluidRemovedMl === null ? <Missing /> : `${session.fluidRemovedMl.toLocaleString("en-GB")} ml`),
    },
    { header: "Status", cell: (session) => <SessionStatusTag session={session} /> },
  ];

  return (
    <DataTable
      columns={hidePatient ? columns.filter((column) => column.header !== "Patient") : columns}
      rows={sessions}
      getRowKey={(session) => String(session.id)}
      emptyState={emptyState}
    />
  );
}

// A reading that was not taken.
function Missing() {
  return (
    <span className="text-muted">
      <span aria-hidden="true">–</span>
      <span className="sr-only">Not recorded</span>
    </span>
  );
}
