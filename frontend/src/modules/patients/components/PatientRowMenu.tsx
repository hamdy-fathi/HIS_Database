"use client"; // opens the row's menu and the delete dialog

import Link from "next/link";
import { useEffect, useId, useRef } from "react";
import { Icon } from "@/components/ui/Icon";
import { DeletePatientDialog } from "@/modules/patients/components/DeletePatientDialog";
import type { Patient } from "@/modules/patients/types";

type PatientRowMenuProps = {
  patient: Patient;
  editHref: string;
  returnPage: number; // the list page to come back to after deleting
  returnQuery: string;
};

const menuItemClasses =
  "flex h-10 w-full items-center gap-2.5 rounded-md px-3 text-left font-medium no-underline transition-colors";

// The "⋯" at the end of a patient row: Edit and Delete. The menu is a browser popover, so it sits
// in the top layer (never clipped by the table) and closes on Escape or a click elsewhere.
export function PatientRowMenu({ patient, editHref, returnPage, returnQuery }: PatientRowMenuProps) {
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Place the menu under the ⋯ button each time it opens. It does not follow the page, so it
  // closes on scroll or resize instead of floating away from its row.
  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    const closeMenu = () => {
      if (menu.matches(":popover-open")) menu.hidePopover();
    };
    function handleBeforeToggle(event: Event) {
      if ((event as ToggleEvent).newState === "open") {
        const buttonBox = buttonRef.current?.getBoundingClientRect();
        if (buttonBox) {
          menu!.style.top = `${buttonBox.bottom + 4}px`;
          menu!.style.right = `${window.innerWidth - buttonBox.right}px`;
        }
        window.addEventListener("scroll", closeMenu, { capture: true });
        window.addEventListener("resize", closeMenu);
      } else {
        window.removeEventListener("scroll", closeMenu, { capture: true });
        window.removeEventListener("resize", closeMenu);
      }
    }
    menu.addEventListener("beforetoggle", handleBeforeToggle);
    return () => {
      menu.removeEventListener("beforetoggle", handleBeforeToggle);
      window.removeEventListener("scroll", closeMenu, { capture: true });
      window.removeEventListener("resize", closeMenu);
    };
  }, []);

  function openDeleteDialog() {
    menuRef.current?.hidePopover();
    dialogRef.current?.showModal();
  }

  return (
    <>
      {/* relative z-10: sits above the row-wide link, so it opens the menu instead of the patient.
          -my-1: a 40px target that does not make the 48px row taller. */}
      <button
        ref={buttonRef}
        type="button"
        popoverTarget={menuId}
        aria-label={`Actions for ${patient.fullName}`}
        className="relative z-10 -my-1 inline-flex size-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
      >
        <Icon name="dots" />
      </button>

      <div
        ref={menuRef}
        id={menuId}
        popover="auto"
        className="inset-auto m-0 w-44 rounded-lg border-0 bg-white p-1 text-base text-slate-900 shadow-raised ring-1 ring-slate-900/10"
      >
        <Link href={editHref} className={`${menuItemClasses} hover:bg-slate-100`}>
          <Icon name="pencil" className="size-4 text-slate-500" />
          Edit
        </Link>
        <button type="button" onClick={openDeleteDialog} className={`${menuItemClasses} text-red-700 hover:bg-red-50`}>
          <Icon name="trash" className="size-4" />
          Delete
        </button>
      </div>

      <DeletePatientDialog
        dialogRef={dialogRef}
        patient={patient}
        returnPage={returnPage}
        returnQuery={returnQuery}
        onClose={() => buttonRef.current?.focus()}
      />
    </>
  );
}
