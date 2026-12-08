import { DeletePatientButton } from "@/modules/patients/components/DeletePatientButton";
import type { Patient } from "@/modules/patients/types";

type PatientDangerZoneProps = {
  patient: Patient;
  returnPage: number;
};

// The end of the edit page: deleting is kept apart from saving, and still goes through the dialog.
export function PatientDangerZone({ patient, returnPage }: PatientDangerZoneProps) {
  return (
    <section
      aria-labelledby="delete-patient-title"
      className="mt-6 flex animate-rise flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-[18px] border border-danger-border bg-surface p-5 [animation-delay:140ms] sm:p-7"
    >
      <div className="flex max-w-xl flex-[1_1_24rem] flex-col gap-1.5">
        <h2 id="delete-patient-title" className="text-[17px] font-bold text-danger-text">
          Delete patient
        </h2>
        <p className="text-sm text-muted">For duplicates and records made by mistake.</p>
        <p className="mt-1 text-sm text-ink-2">
          Deletes {patient.fullName}&apos;s record and photo. You see the record once more before it goes, and you
          can&apos;t undo it.
        </p>
      </div>
      <DeletePatientButton patient={patient} returnPage={returnPage} />
    </section>
  );
}
