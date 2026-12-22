import { Desk } from "@/components/illustrations/Desk";
import { Person } from "@/components/illustrations/Person";

type LandingContactProps = {
  form: React.ReactNode; // the contact form (contact-inquiries module)
};

// "Leave a message at the desk": the public contact form, for visitors who have no account.
// The receptionist stands on the strip of floor along the bottom of the section.
export function LandingContact({ form }: LandingContactProps) {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="scroll-mt-4 border-b-[18px] border-dado bg-desk px-[5%] pt-24 text-ink max-lg:pb-16"
    >
      <div className="mx-auto grid max-w-[1340px] gap-x-[6%] gap-y-10 lg:grid-cols-[5fr_7fr]">
        <div className="flex flex-col">
          <h2 id="contact-title" className="font-display text-[clamp(2.6rem,5.2vw,5rem)] leading-[1.02] font-bold">
            Leave a message at the desk
          </h2>
          <p className="mt-5 max-w-[34rem] text-xl">
            Ask about appointments, dialysis times or a referral. The front desk reads every message and replies by
            email, or calls you if you leave a number.
          </p>
          <p className="mt-4 max-w-[34rem] text-lg">
            In an emergency, don&apos;t wait for a reply: go to the hospital&apos;s emergency department.
          </p>
          <svg viewBox="0 0 520 330" aria-hidden="true" className="mt-auto block w-full max-w-[30rem] pt-10 max-lg:hidden">
            <g transform="translate(250 302) scale(1.8)">
              <Person figure={{ look: "bob", skin: 3, cloth: 3, trousers: 1 }} pose="stand" coat />
            </g>
            <Desk x={265} y={330} scale={0.78} />
          </svg>
        </div>
        <div className="keyline rounded-[6px] bg-paper p-6 after:inset-2 sm:p-9 lg:mb-16">{form}</div>
      </div>
    </section>
  );
}
