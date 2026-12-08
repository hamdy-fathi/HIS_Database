import { Icon } from "@/components/ui/Icon";
import { formatDate } from "@/modules/patients/format";
import { PatientPhoto } from "@/modules/patients/components/PatientPhoto";
import { FULL_SAMPLE_PATIENT } from "@/modules/patients/sample-patient";

// The delete confirmation, as a picture for the landing page: the record is shown once more first.
export function DeletePreview() {
  const patient = FULL_SAMPLE_PATIENT;

  return (
    <div
      role="img"
      aria-label={`Example: confirming before ${patient.fullName}'s record is deleted`}
      className="rounded-[20px] border border-line bg-surface text-ink shadow-raised"
    >
      <div aria-hidden="true" className="flex flex-col gap-3.5 p-5.5">
        <span className="flex size-11 items-center justify-center rounded-xl bg-danger-soft text-danger-text">
          <Icon name="trash" className="size-5" />
        </span>
        <div className="flex flex-col gap-1">
          <span className="text-xl font-extrabold">Delete this patient?</span>
          <span className="text-sm text-ink-2">This deletes the record and its photo. You can&apos;t undo it.</span>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-line-2 bg-surface-2 p-3">
          <PatientPhoto photoUrl={null} patientName={patient.fullName} size="compact" />
          <span className="flex flex-col gap-0.5">
            <span className="text-[15px] font-bold">{patient.fullName}</span>
            <span className="text-[13px] text-ink-2">
              ID {patient.id} · Born {formatDate(patient.dateOfBirth)}
            </span>
          </span>
        </div>
        <div className="flex justify-end gap-2">
          <span className="flex h-10.5 items-center rounded-xl border border-input-border px-4 text-sm font-semibold ring-3 ring-ring">
            Cancel
          </span>
          <span className="flex h-10.5 items-center rounded-xl bg-danger px-4 text-sm font-bold text-on-danger">
            Delete patient
          </span>
        </div>
      </div>
    </div>
  );
}
