"use client"; // opens the delete dialog

import Link from "next/link";
import { useRef } from "react";
import { DeletePatientDialog } from "@/modules/patients/components/DeletePatientDialog";
import type { Patient } from "@/modules/patients/types";

type PatientRowActionsProps = {
  patient: Patient;
  editHref: string;
  returnPage: number; // the list page to come back to after deleting
  canDelete: boolean;
};

const actionClasses =
  "inline-flex h-11 cursor-pointer items-center rounded-[4px] px-3.5 text-lg font-semibold no-underline transition-colors";

// Edit and Delete at the end of a row, named for screen readers. relative z-10: they sit above
// the row-wide link, so they do their own job instead of opening the patient.
export function PatientRowActions({ patient, editHref, returnPage, canDelete }: PatientRowActionsProps) {
  const deleteButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <div className="relative z-10 flex items-center justify-end gap-1">
      <Link href={editHref} aria-label={`Edit ${patient.fullName}`} className={`${actionClasses} text-ink hover:bg-ink hover:text-page`}>
        Edit
      </Link>
      {canDelete && (
        <>
          <button
            ref={deleteButtonRef}
            type="button"
            onClick={() => dialogRef.current?.showModal()}
            aria-label={`Delete ${patient.fullName}`}
            className={`${actionClasses} text-danger hover:bg-danger-solid hover:text-on-danger`}
          >
            Delete
          </button>
          <DeletePatientDialog
            dialogRef={dialogRef}
            patient={patient}
            returnPage={returnPage}
            onClose={() => deleteButtonRef.current?.focus()}
          />
        </>
      )}
    </div>
  );
}
