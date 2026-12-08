"use client"; // opens the delete dialog

import { useRef } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { DeletePatientDialog } from "@/modules/patients/components/DeletePatientDialog";
import type { Patient } from "@/modules/patients/types";

type DeletePatientButtonProps = {
  patient: Patient;
  returnPage: number;
  returnQuery: string;
};

// The edit page's Delete button. It only opens the dialog; the dialog does the deleting.
export function DeletePatientButton({ patient, returnPage, returnQuery }: DeletePatientButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <Button variant="dangerSolid" onClick={() => dialogRef.current?.showModal()}>
        <Icon name="trash" className="size-4" />
        Delete patient
      </Button>
      <DeletePatientDialog dialogRef={dialogRef} patient={patient} returnPage={returnPage} returnQuery={returnQuery} />
    </>
  );
}
