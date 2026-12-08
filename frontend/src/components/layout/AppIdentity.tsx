import { DEPARTMENT_NAME, HOSPITAL_NAME } from "@/config/app";
import { cn } from "@/lib/cn";

type AppIdentityProps = {
  surface?: "brand" | "side"; // the panel it sits on, so the beacon's ring matches it
};

// The app's mark and name. The mark is the hospital "H" sign with an amber beacon light that pulses
// three times when the page opens. (Never a red cross or crescent: those emblems are protected.)
export function AppIdentity({ surface = "brand" }: AppIdentityProps) {
  return (
    <div className="flex items-center gap-3">
      <span className="relative flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-mark text-mark-ink shadow-sm">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth={3.25} strokeLinecap="round">
          <path d="M7 5v14M17 5v14M7 12h10" />
        </svg>
        <span
          className={cn(
            "absolute -top-[3px] -right-[3px] size-3 animate-beacon rounded-full border-2 bg-beacon",
            surface === "side" ? "border-side" : "border-brand",
          )}
        />
      </span>
      <span className="leading-tight">
        <span className="block text-[15px] font-bold">{DEPARTMENT_NAME}</span>
        <span className={cn("block text-[13px]", surface === "side" ? "text-side-muted" : "text-brand-muted")}>
          {HOSPITAL_NAME}
        </span>
      </span>
    </div>
  );
}
