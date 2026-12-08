"use client"; // opens itself on a first visit and remembers that it was seen

import { useEffect, useRef } from "react";
import { getButtonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

const SEEN_KEY = "his-patients-help-seen";

// The "?" next to Register patient: three lines on how the list works. On this browser's first
// visit it opens by itself as a tip; once closed it stays closed until someone clicks "?".
export function PatientsHelp() {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (detailsRef.current && localStorage.getItem(SEEN_KEY) === null) detailsRef.current.open = true;
  }, []);

  function handleToggle(event: React.SyntheticEvent<HTMLDetailsElement>) {
    if (!event.currentTarget.open) localStorage.setItem(SEEN_KEY, "yes");
  }

  return (
    <details ref={detailsRef} onToggle={handleToggle} className="relative">
      <summary
        aria-label="How this list works"
        className="flex size-11 cursor-pointer list-none items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white hover:text-slate-900 [&::-webkit-details-marker]:hidden"
      >
        <Icon name="help" className="size-6" />
      </summary>
      {/* Opens to the right on phones (the "?" is at the left edge there), to the left on wider screens. */}
      <div className="absolute top-full left-0 z-20 mt-2 w-[min(21rem,calc(100vw-2rem))] rounded-xl bg-white p-5 shadow-raised ring-1 ring-slate-900/10 sm:right-0 sm:left-auto">
        <p className="font-semibold text-slate-950">How this list works</p>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-slate-600 marker:font-semibold marker:text-slate-400">
          <li>
            <span className="font-semibold text-slate-900">Register patient</span> adds someone. HIS issues the ID
            when you save.
          </li>
          <li>Search finds a patient by name or ID.</li>
          <li>
            Select a row to open and edit that patient. Delete is under{" "}
            <span className="font-semibold text-slate-900">⋯</span> at the end of the row.
          </li>
        </ol>
        <button
          type="button"
          onClick={() => detailsRef.current?.removeAttribute("open")}
          className={`${getButtonClasses({ variant: "secondary", size: "small" })} mt-4`}
        >
          Got it
        </button>
      </div>
    </details>
  );
}
