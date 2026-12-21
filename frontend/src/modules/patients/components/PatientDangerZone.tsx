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
      className="mt-10 flex animate-rise flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t-2 border-field-line pt-6"
    >
      <div className="flex max-w-xl flex-[1_1_22rem] flex-col gap-1">
        <h2 id="delete-patient-title" className="font-display text-2xl font-bold text-ink">
          Delete patient
        </h2>
        <p className="text-base text-muted">
          For duplicates and records made by mistake. You see {patient.fullName} once more before the record goes,
          and you can&apos;t undo it.
        </p>
      </div>
      <DeletePatientButton patient={patient} returnPage={returnPage} />
    </section>
  );
}
