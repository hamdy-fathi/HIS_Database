import { DeletePatientButton } from "@/modules/patients/components/DeletePatientButton";
import type { Patient } from "@/modules/patients/types";

type PatientDangerZoneProps = {
  patient: Patient;
  returnPage: number;
  returnQuery: string;
};

// The end of the edit page: deleting is kept apart from saving, and still goes through the dialog.
export function PatientDangerZone({ patient, returnPage, returnQuery }: PatientDangerZoneProps) {
  return (
    <section className="mt-10 grid gap-4 border-t border-slate-200 pt-8 lg:grid-cols-[15rem_1fr] lg:gap-8">
      <div>
        <h2 className="font-semibold text-slate-950">Delete patient</h2>
        <p className="text-sm text-slate-600">For duplicates and records made by mistake.</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white p-6 shadow-card ring-1 ring-red-200">
        <p className="max-w-md text-slate-700">
          Deletes {patient.fullName}&apos;s record and photo. You see the record once more before it goes, and you
          can&apos;t undo it.
        </p>
        <DeletePatientButton patient={patient} returnPage={returnPage} returnQuery={returnQuery} />
      </div>
    </section>
  );
}
