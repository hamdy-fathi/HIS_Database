import { Desk } from "@/components/illustrations/Desk";
import { Person } from "@/components/illustrations/Person";
import { Board } from "@/components/ui/Board";
import { Icon, type IconName } from "@/components/ui/Icon";
import { contactDetails } from "@/config/contact";

type LandingContactProps = {
  form?: React.ReactNode; // the contact form (contact-inquiries module), when messages can be received
};

const lines: { icon: IconName; label: string; value: string; href?: string }[] = [
  { icon: "phone", label: "Phone", value: contactDetails.phone, href: `tel:${contactDetails.phone.replace(/\s/g, "")}` },
  { icon: "mail", label: "Email", value: contactDetails.email, href: `mailto:${contactDetails.email}` },
  { icon: "pin", label: "Address", value: contactDetails.address },
  { icon: "clock", label: "Clinic hours", value: `Visits: ${contactDetails.visitHours}` },
  { icon: "drop", label: "Dialysis hours", value: `Dialysis: ${contactDetails.dialysisHours}` },
];

// Reception: how to reach the department, and a form on the board beside the desk.
export function LandingContact({ form }: LandingContactProps) {
  return (
    <section id="contact" aria-labelledby="contact-title" className="scroll-mt-4 overflow-hidden bg-desk px-[5%] pt-16 text-ink">
      <div className="mx-auto grid max-w-[1340px] gap-x-[6%] gap-y-12 lg:grid-cols-[5fr_6fr]">
        <div className="flex flex-col">
          <h2 id="contact-title" className="font-display text-[clamp(2.6rem,5.2vw,5rem)] leading-[1.02] font-bold">
            Ask at the desk
          </h2>
          <dl className="mt-7 flex flex-col gap-3 text-xl">
            {lines.map((line) => (
              <div key={line.label} className="flex items-start gap-3.5">
                <dt className="mt-1">
                  <Icon name={line.icon} className="size-6" />
                  <span className="sr-only">{line.label}</span>
                </dt>
                <dd className="min-w-0 wrap-anywhere">
                  {line.href ? (
                    <a href={line.href} className="-my-2 inline-block py-2 font-semibold text-ink underline">
                      {line.value}
                    </a>
                  ) : (
                    line.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
          {/* On phones the desk would only push the form away. */}
          <svg viewBox="-215 -440 430 440" aria-hidden="true" className="mt-10 block w-full max-w-120 max-lg:hidden lg:mt-auto lg:pt-10">
            <g transform="translate(-50 -40) scale(2.2)">
              <Person figure={{ look: "bob", skin: 3, cloth: 3, trousers: 1 }} pose="stand" coat />
            </g>
            <Desk x={0} y={0} />
          </svg>
        </div>
        {form && (
          <div className="pb-14">
            <Board className="sm:p-8">
              <h3 className="mb-5 font-display text-3xl font-bold">Write to reception</h3>
              {form}
            </Board>
          </div>
        )}
      </div>
    </section>
  );
}
