"use client"; // closes the browser's <dialog> when its backdrop is clicked

import { useId } from "react";

type DialogProps = {
  dialogRef: React.RefObject<HTMLDialogElement | null>; // the opener calls dialogRef.current.showModal()
  title: string;
  picture?: React.ReactNode; // beside the text, e.g. the photo of who it is about
  onClose?: () => void; // e.g. put the focus back on the button that opened it
  children: React.ReactNode;
};

// A question that must be answered before going on, framed like the department's doorways.
// The browser's own <dialog>: it keeps the focus inside and closes with Escape.
export function Dialog({ dialogRef, title, picture, onClose, children }: DialogProps) {
  const titleId = useId();

  // A click on the dimmed backdrop (outside the panel) closes the dialog, like the safe button.
  function handleDialogClick(event: React.MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) dialogRef.current?.close();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClick={handleDialogClick}
      onClose={onClose}
      className="m-auto w-[min(100%-1.5rem,46rem)] -translate-y-8 rounded-[6px] border-10 border-brick bg-page p-0 text-left text-lg whitespace-normal text-ink opacity-0 transition-[opacity,translate,display,overlay] transition-discrete duration-220 ease-out-soft backdrop:bg-overlay open:translate-y-0 open:opacity-100 starting:open:-translate-y-8 starting:open:opacity-0"
    >
      <div className="flex flex-col gap-6 p-6 sm:flex-row sm:p-8">
        {picture}
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <h2 id={titleId} className="font-display text-[34px] leading-tight font-bold text-balance">
            {title}
          </h2>
          {children}
        </div>
      </div>
    </dialog>
  );
}
