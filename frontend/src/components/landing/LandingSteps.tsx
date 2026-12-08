import { LandingSectionTitle } from "@/components/landing/LandingSectionTitle";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type Step = {
  title: string; // "Register"
  description: string;
  points: string[]; // three short facts, each with a check mark
  picture: React.ReactNode; // what the step looks like in HIS
};

type LandingStepsProps = {
  steps: Step[];
};

// "How it works": one row per step, numbered, with its picture on alternating sides.
export function LandingSteps({ steps }: LandingStepsProps) {
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-title" className="flex scroll-mt-6 flex-col gap-18">
      <LandingSectionTitle
        id="how-it-works-title"
        kicker="How it works"
        title="Three jobs, done well"
        description="HIS keeps the department's patient records in one place: register a patient, check you have the right one, and keep the record up to date."
        centered
      />
      {steps.map((step, index) => (
        <div key={step.title} className="flex flex-wrap items-center gap-x-16 gap-y-12">
          <div className={cn("flex flex-[1_1_24rem] animate-rise flex-col gap-4.5", index % 2 === 1 && "lg:order-2")}>
            <span
              aria-hidden="true"
              className="text-[56px] leading-none font-extrabold text-primary-soft font-stretch-expanded [-webkit-text-stroke:1.5px_var(--color-primary)]"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3 className="text-3xl font-extrabold text-ink uppercase font-stretch-expanded">{step.title}</h3>
            <p className="max-w-md text-[17px] text-ink-2">{step.description}</p>
            <ul className="flex flex-col gap-2.5">
              {step.points.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-[15px] text-ink-2">
                  <span className="mt-px flex size-5.5 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-text">
                    <Icon name="check" className="size-[13px]" />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-[1_1_26rem] animate-rise justify-center [animation-delay:120ms]">
            <div className="w-full max-w-120">{step.picture}</div>
          </div>
        </div>
      ))}
    </section>
  );
}
