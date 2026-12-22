"use client"; // opens the delete dialog

import { useRef } from "react";
import { Button } from "@/components/ui/Button";
import { DeletePatientDialog } from "@/modules/patients/components/DeletePatientDialog";
import type { Patient } from "@/modules/patients/types";

type DeletePatientButtonProps = {
  patient: Patient;
  returnPage: number;
};

// The edit page's Delete button. It only opens the dialog; the dialog does the deleting.
export function DeletePatientButton({ patient, returnPage }: DeletePatientButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <Button variant="dangerQuiet" onClick={() => dialogRef.current?.showModal()}>
        Delete patient
      </Button>
      <DeletePatientDialog dialogRef={dialogRef} patient={patient} returnPage={returnPage} />
    </>
  );
}
