"use client"; // opens itself on a first visit and remembers that it was seen

import { useEffect, useRef } from "react";
import { getButtonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

const SEEN_KEY = "his-patients-help-seen";

// The "?" next to Register patient: two lines on how the list works. On this browser's first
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
        className="flex size-12 cursor-pointer list-none items-center justify-center rounded-xl border border-line bg-surface text-muted transition-colors hover:bg-ghost-hover hover:text-ink [&::-webkit-details-marker]:hidden"
      >
        <Icon name="help" className="size-[22px]" />
      </summary>
      {/* Opens to the right on phones (the "?" is at the left edge there), to the left on wider screens. */}
      <div className="absolute top-full left-0 z-20 mt-2 w-[min(21rem,calc(100vw-2rem))] animate-pop rounded-2xl border border-line bg-surface p-5 shadow-raised sm:right-0 sm:left-auto">
        <p className="font-bold text-ink">How this list works</p>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-ink-2 marker:font-bold marker:text-faint">
          <li>
            <span className="font-semibold text-ink">Register patient</span> adds someone. HIS issues the ID when you
            save.
          </li>
          <li>
            Select a row to open and edit that patient. Delete is under{" "}
            <span className="font-semibold text-ink">⋯</span> at the end of the row.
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
