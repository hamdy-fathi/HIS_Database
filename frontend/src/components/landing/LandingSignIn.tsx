import { DEPARTMENT_NAME } from "@/config/app";

type LandingSignInProps = {
  signInPanel: React.ReactNode; // the working sign-in form, or a way in for staff already signed in
};

// The closing band of the landing page: who can sign in, and the sign-in card.
export function LandingSignIn({ signInPanel }: LandingSignInProps) {
  return (
    <section className="flex animate-rise flex-wrap items-center gap-10 rounded-[28px] bg-brand bg-dots p-6 text-brand-ink sm:p-13">
      <div className="flex flex-[1_1_22rem] flex-col gap-4">
        <p className="text-[clamp(2rem,4vw,3rem)] leading-[0.98] font-extrabold uppercase font-stretch-expanded">
          For department staff
        </p>
        <p className="max-w-md text-[17px] text-brand-muted">
          Only {DEPARTMENT_NAME} staff can sign in. Use your staff account to open patient records.
        </p>
      </div>
      <section
        id="sign-in"
        aria-labelledby="sign-in-title"
        className="flex max-w-115 flex-[1_1_23rem] scroll-mt-6 flex-col gap-6 rounded-[20px] bg-surface p-6 text-ink shadow-raised sm:p-8"
      >
        <div className="flex flex-col gap-1.5">
          <h2 id="sign-in-title" className="text-[26px] font-extrabold tracking-tight">
            Staff sign in
          </h2>
          <p className="text-muted">Patient screens are open to department staff only.</p>
        </div>
        {signInPanel}
      </section>
    </section>
  );
}
