import { DEPARTMENT_NAME, HOSPITAL_NAME } from "@/config/app";
import { cn } from "@/lib/cn";

type AppIdentityProps = {
  tone?: "onBlue" | "onWhite"; // the colour of the surface it sits on
};

// The app's mark and name. The mark is the hospital "H" sign with a red beacon light.
// (Never a red cross or crescent: those emblems are protected.)
export function AppIdentity({ tone = "onWhite" }: AppIdentityProps) {
  const isOnBlue = tone === "onBlue";

  return (
    <div className="flex items-center gap-3">
      <span
        className={cn(
          "relative flex size-10 shrink-0 items-center justify-center rounded-lg shadow-sm",
          isOnBlue ? "bg-white text-primary-700" : "bg-primary-600 text-white",
        )}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6" fill="none" stroke="currentColor" strokeWidth={3.25} strokeLinecap="round">
          <path d="M7 5v14M17 5v14M7 12h10" />
        </svg>
        <span
          className={cn(
            "absolute -top-1 -right-1 size-3 rounded-full bg-red-600 ring-2",
            isOnBlue ? "ring-primary-700" : "ring-white",
          )}
        />
      </span>
      <span className="leading-tight">
        <span className={cn("block font-bold", isOnBlue ? "text-white" : "text-slate-950")}>{DEPARTMENT_NAME}</span>
        <span className={cn("block text-sm", isOnBlue ? "text-primary-200" : "text-slate-600")}>{HOSPITAL_NAME}</span>
      </span>
    </div>
  );
}
