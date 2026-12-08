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
};

const menuItemClasses =
  "flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left text-[15px] font-semibold no-underline transition-colors";

// The "⋯" at the end of a patient row: Edit and Delete. The menu is a browser popover, so it sits
// in the top layer (never clipped by the table) and closes on Escape or a click elsewhere.
export function PatientRowMenu({ patient, editHref, returnPage }: PatientRowMenuProps) {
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
          menu!.style.top = `${buttonBox.bottom + 6}px`;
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
      {/* relative z-10: sits above the row-wide link, so it opens the menu instead of the patient. */}
      <button
        ref={buttonRef}
        type="button"
        popoverTarget={menuId}
        aria-label={`Actions for ${patient.fullName}`}
        className="relative z-10 inline-flex size-10 cursor-pointer items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-ghost-hover hover:text-ink"
      >
        <Icon name="dots" />
      </button>

      <div
        ref={menuRef}
        id={menuId}
        popover="auto"
        className="inset-auto m-0 w-46 origin-top-right animate-pop rounded-xl border border-line bg-surface p-1.5 text-ink shadow-raised"
      >
        <Link href={editHref} className={`${menuItemClasses} text-ink hover:bg-ghost-hover`}>
          <Icon name="pencil" className="size-[17px]" />
          Edit
        </Link>
        <button type="button" onClick={openDeleteDialog} className={`${menuItemClasses} text-danger-text hover:bg-danger-soft`}>
          <Icon name="trash" className="size-[17px]" />
          Delete
        </button>
      </div>

      <DeletePatientDialog
        dialogRef={dialogRef}
        patient={patient}
        returnPage={returnPage}
        onClose={() => buttonRef.current?.focus()}
      />
    </>
  );
}
