"use client"; // closes the browser's <dialog>, and tells the waiting room who is leaving

import { useId } from "react";
import { Button } from "@/components/ui/Button";
import { NumberPlate } from "@/components/ui/NumberPlate";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { deletePatientAction } from "@/modules/patients/actions";
import { formatDate } from "@/modules/patients/format";
import { PatientPhoto } from "@/modules/patients/components/PatientPhoto";
import type { Patient } from "@/modules/patients/types";
import { announcePatientLeaving } from "@/modules/patients/waiting-room";

type DeletePatientDialogProps = {
  dialogRef: React.RefObject<HTMLDialogElement | null>; // the opener calls dialogRef.current.showModal()
  patient: Patient;
  returnPage: number; // the list page to come back to after deleting
  onClose?: () => void; // e.g. put the focus back on the button that opened it
};

// Delete only after seeing exactly who will be deleted: photo, name, ID, date of birth, national ID.
// Keep patient has the focus, so pressing Enter by habit never deletes.
export function DeletePatientDialog({ dialogRef, patient, returnPage, onClose }: DeletePatientDialogProps) {
  const titleId = useId();

  function closeDialog() {
    dialogRef.current?.close();
  }

  // A click on the dimmed backdrop (outside the panel) closes the dialog, like Keep patient.
  function handleDialogClick(event: React.MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) closeDialog();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClick={handleDialogClick}
      onClose={onClose}
      className="m-auto w-[min(100%-1.5rem,46rem)] -translate-y-8 rounded-[6px] border-10 border-brick bg-page p-0 text-left text-lg text-ink opacity-0 transition-[opacity,translate,display,overlay] transition-discrete duration-220 ease-out-soft backdrop:bg-overlay open:translate-y-0 open:opacity-100 starting:open:-translate-y-8 starting:open:opacity-0"
    >
      <form action={deletePatientAction} onSubmit={() => announcePatientLeaving(patient.id)}>
        <input type="hidden" name="patientId" value={patient.id} />
        <input type="hidden" name="returnPage" value={returnPage} />

        <div className="flex flex-col gap-6 p-6 sm:flex-row sm:p-8">
          <div className="flex shrink-0 items-end gap-3 sm:flex-col sm:items-center">
            <PatientPhoto photoUrl={patient.photoUrl} patientName={patient.fullName} size="large" />
            <NumberPlate>{patient.id}</NumberPlate>
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <h2 id={titleId} className="font-display text-[34px] leading-tight font-bold text-balance">
              Delete {patient.fullName}?
            </h2>
            <dl className="grid grid-cols-[9rem_1fr] gap-x-4 gap-y-1">
              <dt className="text-muted">Date of birth</dt>
              <dd className="font-semibold">{formatDate(patient.dateOfBirth)}</dd>
              <dt className="text-muted">National ID</dt>
              <dd className="font-semibold">{patient.nationalId}</dd>
              <dt className="text-muted">Phone</dt>
              <dd className="font-semibold">{patient.phone}</dd>
            </dl>
            <p>This deletes the record and its photo. You can&apos;t undo it.</p>
            <div className="mt-1 flex flex-wrap gap-3">
              {/* autoFocus: the safe choice gets the focus when the dialog opens */}
              <Button variant="quiet" onClick={closeDialog} autoFocus>
                Keep patient
              </Button>
              <SubmitButton variant="danger" pendingLabel="Deleting…">
                Delete patient
              </SubmitButton>
            </div>
          </div>
        </div>
      </form>
    </dialog>
  );
}
