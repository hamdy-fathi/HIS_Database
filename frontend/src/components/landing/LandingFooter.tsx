import { Logo } from "@/components/ui/Logo";
import { DEPARTMENT_NAME, HOSPITAL_NAME } from "@/config/app";

export function LandingFooter() {
  return (
    <footer className="flex flex-wrap items-center gap-x-10 gap-y-3 bg-night-deep px-[5%] py-6 text-base text-white">
      <Logo markClassName="text-sun" />
      <p>
        Hospital Information System, {DEPARTMENT_NAME}, {HOSPITAL_NAME}
      </p>
      <p className="sm:ml-auto">Every patient shown on this page is sample data.</p>
    </footer>
  );
}
