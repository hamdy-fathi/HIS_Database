import { Logo } from "@/components/ui/Logo";
import { DEPARTMENT_NAME, HOSPITAL_NAME } from "@/config/app";

export function LandingFooter() {
  return (
    <footer className="flex flex-wrap items-center gap-x-10 gap-y-3 bg-night-deep px-[5%] py-6 text-base text-white">
      <Logo markClassName="text-sun" />
      <p>
        Hospital Information System, {DEPARTMENT_NAME}, {HOSPITAL_NAME}
      </p>
      <p className="sm:ml-auto">The patients, doctors and contact details on this page are samples.</p>
    </footer>
  );
}
