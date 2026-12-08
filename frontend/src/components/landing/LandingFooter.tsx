import { APP_NAME, DEPARTMENT_NAME, HOSPITAL_NAME } from "@/config/app";

export function LandingFooter() {
  return (
    <footer className="border-t border-slate-200 bg-ground">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-6 py-6 text-sm text-slate-600">
        <p>
          <span className="font-semibold text-slate-900">{APP_NAME}</span> · Hospital Information System · {DEPARTMENT_NAME},{" "}
          {HOSPITAL_NAME}
        </p>
        <p>Database Systems course project · Phase 1</p>
      </div>
    </footer>
  );
}
