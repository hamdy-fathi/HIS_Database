import { formatDate } from "@/modules/patients/format";
import { getRecordCompleteness } from "@/modules/patients/record";
import { PatientPhoto } from "@/modules/patients/components/PatientPhoto";
import { RecordKidney } from "@/modules/patients/components/RecordKidney";
import type { PatientInput } from "@/modules/patients/types";

type RecordBoardProps = {
  draft: PatientInput; // the form's values as they are typed
  photoUrl: string | null; // the chosen photo's preview, or the saved photo
  patientId?: number; // edit: the ID already issued
  isSaving: boolean;
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

// The record pinned on the reception wall, filling in as the form does: the photo in its arch,
// the identity, and the kidney whose parts fill as each detail becomes valid. Below hangs the
// ID plate: issued when the patient is saved.
export function RecordBoard({ draft, photoUrl, patientId, isSaving }: RecordBoardProps) {
  const record = getRecordCompleteness(draft, { validate: true });
  const name = draft.fullName.trim();
  const still =
    record.count === 8
      ? "All eight details"
      : record.count === 0
        ? "No details yet"
        : `Still needs ${record.missing.length > 3 ? `${record.missing.length} details` : record.missing.join(", ")}`;

  return (
    <div className="relative">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border-[10px] border-wood bg-paper p-4 text-ink outline-2 outline-wood-dark">
        <PatientPhoto photoUrl={photoUrl} patientName={name || "New patient"} size="medium" />
        <div className="flex min-w-0 flex-col leading-snug">
          <p className={name ? "font-display text-2xl leading-tight font-bold" : "font-display text-2xl leading-tight text-muted"}>
            {name || "Full name"}
          </p>
          <p className={ISO_DATE.test(draft.dateOfBirth) ? "" : "text-muted"}>
            {ISO_DATE.test(draft.dateOfBirth) ? formatDate(draft.dateOfBirth) : "Date of birth"}
          </p>
          <p className={draft.nationalId ? "" : "text-muted"}>{draft.nationalId || "National ID"}</p>
          <p className="mt-1 text-base text-muted" aria-live="polite">
            {still}
          </p>
        </div>
        <RecordKidney recorded={record.recorded} centre={`${record.count}/8`} animated title={`${record.count} of 8 details recorded`} className="w-28" />
      </div>
      <div className="mt-4 flex justify-end pr-4">
        <div className="keyline flex flex-col items-center rounded-[4px] bg-plate px-5 py-2.5 text-on-plate after:inset-1.5">
          <span className="text-[15px]">Patient ID</span>
          {patientId ? (
            <span className="font-display text-5xl leading-none font-bold">{patientId}</span>
          ) : (
            <span className="font-display text-2xl font-bold">{isSaving ? "Issuing…" : "On save"}</span>
          )}
        </div>
      </div>
    </div>
  );
}
