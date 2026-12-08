import { AppIdentity } from "@/components/layout/AppIdentity";
import { getButtonClasses } from "@/components/ui/Button";
import { DEPARTMENT_NAME, HOSPITAL_NAME } from "@/config/app";

type LandingHeroProps = {
  plate: React.ReactNode; // a sample patient record
  signInPanel: React.ReactNode; // the working sign-in form
};

// Big lettering on livery blue, with two panels overlapping the blue edge: a sample record
// and the sign-in form.
export function LandingHero({ plate, signInPanel }: LandingHeroProps) {
  return (
    <>
      <header className="bg-primary-700 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5">
          <AppIdentity tone="onBlue" />
          {/* Large screens show the form in the first view; smaller ones need the jump. */}
          <a href="#sign-in" className={`${getButtonClasses({ variant: "inverse", size: "small" })} lg:hidden`}>
            Sign in
          </a>
        </div>
        <div className="mx-auto max-w-6xl px-6 pt-10 pb-48 lg:pt-14 lg:pb-56">
          <h1 className="text-[clamp(2rem,8.5vw,6rem)] leading-[0.92] font-extrabold tracking-tight uppercase font-stretch-expanded">
            <span className="block">Patient</span>
            <span className="block">records</span>
          </h1>
          <p className="mt-6 max-w-xl text-xl text-primary-100">
            Register the {DEPARTMENT_NAME}&apos;s patients at {HOSPITAL_NAME}, then find them again by name or
            ID.
          </p>
        </div>
      </header>

      <div className="mx-auto -mt-32 grid max-w-6xl items-start gap-6 px-6 pb-20 lg:-mt-40 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-3">
          {plate}
          <p className="max-w-lg px-1 text-slate-600">
            Each record opens with the photo and ID, so you can check you have the right patient before you change
            anything.
          </p>
        </div>
        <section
          id="sign-in"
          aria-labelledby="sign-in-title"
          className="scroll-mt-6 rounded-xl bg-white p-6 shadow-raised ring-1 ring-slate-900/5 sm:p-8"
        >
          <h2 id="sign-in-title" className="text-2xl font-bold text-slate-950">
            Staff sign in
          </h2>
          <p className="mt-1 mb-6 text-slate-600">Patient screens are open to department staff only.</p>
          {signInPanel}
        </section>
      </div>
    </>
  );
}
