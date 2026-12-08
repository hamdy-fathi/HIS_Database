import { APP_NAME, DEPARTMENT_NAME, HOSPITAL_NAME } from "@/config/app";

export function LandingFooter() {
  return (
    <footer className="border-t border-line bg-surface-2">
      <div className="mx-auto flex max-w-295 flex-wrap items-center justify-between gap-2 px-4 py-6 text-sm text-muted sm:px-10">
        <p>
          <span className="font-extrabold font-stretch-expanded">{APP_NAME}</span> · Hospital Information System ·{" "}
          {DEPARTMENT_NAME}, {HOSPITAL_NAME}
        </p>
        <p>Database Systems course project · Phase 1</p>
      </div>
    </footer>
  );
}
