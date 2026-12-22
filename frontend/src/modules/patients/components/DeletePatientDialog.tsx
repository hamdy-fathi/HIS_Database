"use client"; // tells the waiting room who is leaving, and shows why a record can't be deleted

import { useActionState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { DetailList } from "@/components/ui/DetailList";
import { Dialog } from "@/components/ui/Dialog";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { NumberPlate } from "@/components/ui/NumberPlate";
import { PersonPhoto } from "@/components/ui/PersonPhoto";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { formatDate } from "@/lib/dates";
import { deletePatientAction } from "@/modules/patients/actions";
import type { Patient } from "@/modules/patients/types";
import { announcePatientLeaving, announcePatientStaying } from "@/modules/patients/waiting-room";

type DeletePatientDialogProps = {
  dialogRef: React.RefObject<HTMLDialogElement | null>; // the opener calls dialogRef.current.showModal()
  patient: Patient;
  returnPage: number; // the list page to come back to after deleting
  onClose?: () => void; // e.g. put the focus back on the button that opened it
};

// Delete only after seeing exactly who will be deleted: photo, name, ID, date of birth, national ID.
// Keep patient has the focus, so pressing Enter by habit never deletes.
export function DeletePatientDialog({ dialogRef, patient, returnPage, onClose }: DeletePatientDialogProps) {
  const [state, formAction] = useActionState(deletePatientAction, { error: null });

  useEffect(() => {
    if (state.error) announcePatientStaying(patient.id);
  }, [state, patient.id]);

  return (
    <Dialog
      dialogRef={dialogRef}
      title={`Delete ${patient.fullName}?`}
      onClose={onClose}
      picture={
        <div className="flex shrink-0 items-end gap-3 sm:flex-col sm:items-center sm:justify-end">
          <PersonPhoto photoUrl={patient.photoUrl} name={patient.fullName} size="large" />
          <NumberPlate>{patient.id}</NumberPlate>
        </div>
      }
    >
      <DetailList
        details={[
          { label: "Date of birth", value: formatDate(patient.dateOfBirth) },
          { label: "National ID", value: patient.nationalId },
          { label: "Phone", value: patient.phone },
        ]}
      />
      <p>This deletes the record and its photo. You can&apos;t undo it.</p>
      {state.error && <ErrorMessage boxed>{state.error}</ErrorMessage>}
      <form action={formAction} onSubmit={() => announcePatientLeaving(patient.id)} className="mt-1 flex flex-wrap gap-3">
        <input type="hidden" name="patientId" value={patient.id} />
        <input type="hidden" name="returnPage" value={returnPage} />
        {/* autoFocus: the safe choice gets the focus when the dialog opens */}
        <Button variant="quiet" onClick={() => dialogRef.current?.close()} autoFocus>
          Keep patient
        </Button>
        {!state.error && (
          <SubmitButton variant="danger" pendingLabel="Deleting…">
            Delete patient
          </SubmitButton>
        )}
      </form>
    </Dialog>
  );
}
