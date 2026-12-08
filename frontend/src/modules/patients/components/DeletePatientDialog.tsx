"use client"; // closes the browser's <dialog>

import { useId } from "react";
import { Button } from "@/components/ui/Button";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { deletePatientAction } from "@/modules/patients/actions";
import { formatDate } from "@/modules/patients/format";
import { PatientPhoto } from "@/modules/patients/components/PatientPhoto";
import type { Patient } from "@/modules/patients/types";

type DeletePatientDialogProps = {
  dialogRef: React.RefObject<HTMLDialogElement | null>; // the opener calls dialogRef.current.showModal()
  patient: Patient;
  returnPage: number; // the list page to come back to after deleting
  returnQuery: string;
  onClose?: () => void; // e.g. put the focus back on the menu that opened it
};

// Delete only after seeing exactly who will be deleted: photo, name, ID and date of birth.
// Cancel has the focus, so pressing Enter by habit never deletes.
export function DeletePatientDialog({ dialogRef, patient, returnPage, returnQuery, onClose }: DeletePatientDialogProps) {
  const titleId = useId();

  function closeDialog() {
    dialogRef.current?.close();
  }

  // A click on the dimmed backdrop (outside the panel) closes the dialog, like Cancel.
  function handleDialogClick(event: React.MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) closeDialog();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClick={handleDialogClick}
      onClose={onClose}
      className="m-auto w-[min(100%-2rem,30rem)] translate-y-2 rounded-xl bg-white p-0 text-left text-slate-900 opacity-0 shadow-raised transition-[opacity,translate,display,overlay] transition-discrete duration-200 ease-out backdrop:bg-primary-950/55 open:translate-y-0 open:opacity-100 motion-reduce:transition-none starting:open:translate-y-2 starting:open:opacity-0"
    >
      <form action={deletePatientAction}>
        <input type="hidden" name="patientId" value={patient.id} />
        <input type="hidden" name="returnPage" value={returnPage} />
        <input type="hidden" name="returnQuery" value={returnQuery} />

        <div className="p-6">
          <h2 id={titleId} className="text-xl font-bold text-slate-950">
            Delete this patient?
          </h2>
          <p className="mt-1 text-slate-600">This deletes the record and its photo. You can&apos;t undo it.</p>

          <div className="mt-5 flex items-center gap-4 rounded-lg bg-slate-50 p-4">
            <PatientPhoto photoUrl={patient.photoUrl} patientName={patient.fullName} size="medium" />
            <div>
              <p className="text-lg font-semibold text-slate-950">{patient.fullName}</p>
              <p className="text-slate-600">
                ID {patient.id} · Born {formatDate(patient.dateOfBirth)}
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
          {/* autoFocus: the safe choice gets the focus when the dialog opens */}
          <Button variant="secondary" onClick={closeDialog} autoFocus>
            Cancel
          </Button>
          <SubmitButton variant="dangerSolid" pendingLabel="Deleting…">
            Delete patient
          </SubmitButton>
        </div>
      </form>
    </dialog>
  );
}
