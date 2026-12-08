"use client"; // closes the browser's <dialog>

import { useId } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { deletePatientAction } from "@/modules/patients/actions";
import { formatDate } from "@/modules/patients/format";
import { PatientPhoto } from "@/modules/patients/components/PatientPhoto";
import type { Patient } from "@/modules/patients/types";

type DeletePatientDialogProps = {
  dialogRef: React.RefObject<HTMLDialogElement | null>; // the opener calls dialogRef.current.showModal()
  patient: Patient;
  returnPage: number; // the list page to come back to after deleting
  onClose?: () => void; // e.g. put the focus back on the menu that opened it
};

// Delete only after seeing exactly who will be deleted: photo, name, ID and date of birth.
// Cancel has the focus, so pressing Enter by habit never deletes.
// The page dims and the dialog rises into place (both still when motion is reduced).
export function DeletePatientDialog({ dialogRef, patient, returnPage, onClose }: DeletePatientDialogProps) {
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
      className="m-auto w-[min(100%-2rem,29rem)] translate-y-2.5 scale-97 rounded-[20px] border border-line bg-surface p-0 text-left text-ink opacity-0 shadow-raised transition-[opacity,translate,scale,display,overlay] transition-discrete duration-250 ease-out backdrop:bg-overlay backdrop:opacity-0 backdrop:transition-opacity backdrop:duration-200 open:translate-y-0 open:scale-100 open:opacity-100 open:backdrop:opacity-100 motion-reduce:transition-none starting:open:translate-y-2.5 starting:open:scale-97 starting:open:opacity-0 starting:open:backdrop:opacity-0"
    >
      <form action={deletePatientAction}>
        <input type="hidden" name="patientId" value={patient.id} />
        <input type="hidden" name="returnPage" value={returnPage} />

        <div className="flex flex-col gap-4.5 p-7 pb-6">
          <span className="flex size-12 items-center justify-center rounded-[14px] bg-danger-soft text-danger-text">
            <Icon name="trash" className="size-[22px]" />
          </span>
          <div className="flex flex-col gap-1.5">
            <h2 id={titleId} className="text-[22px] font-extrabold text-ink">
              Delete this patient?
            </h2>
            <p className="text-ink-2">This deletes the record and its photo. You can&apos;t undo it.</p>
          </div>

          <div className="flex items-center gap-3.5 rounded-[14px] border border-line-2 bg-surface-2 p-3.5">
            <PatientPhoto photoUrl={patient.photoUrl} patientName={patient.fullName} size="medium" />
            <div>
              <p className="text-[17px] font-bold text-ink">{patient.fullName}</p>
              <p className="text-sm text-ink-2">
                ID {patient.id} · Born {formatDate(patient.dateOfBirth)}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2.5 rounded-b-[20px] border-t border-line bg-surface-2 px-7 py-4">
          {/* autoFocus: the safe choice gets the focus when the dialog opens */}
          <Button variant="secondary" onClick={closeDialog} autoFocus>
            Cancel
          </Button>
          <SubmitButton variant="dangerSolid" pendingLabel="Deleting…">
            <Icon name="trash" className="size-[18px]" />
            Delete patient
          </SubmitButton>
        </div>
      </form>
    </dialog>
  );
}
