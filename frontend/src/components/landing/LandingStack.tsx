import { Fragment } from "react";
import { LandingSectionTitle } from "@/components/landing/LandingSectionTitle";
import { Icon, type IconName } from "@/components/ui/Icon";

// The three parts of HIS, left to right in the order a request travels.
const layers: { name: string; icon: IconName; tools: string[]; note: string }[] = [
  { name: "Frontend", icon: "monitor", tools: ["Next.js", "React", "Tailwind CSS"], note: "frontend/src/modules/patients" },
  { name: "Backend", icon: "server", tools: ["Python", "FastAPI", "SQLAlchemy"], note: "backend/app/modules/patients" },
  { name: "Database", icon: "database", tools: ["PostgreSQL", "Alembic migrations"], note: "Schema changes kept as migrations" },
];

// "Built with": the stack, and how a feature is split between the frontend and backend.
export function LandingStack() {
  return (
    <section id="built-with" aria-labelledby="built-with-title" className="flex scroll-mt-6 flex-col gap-10">
      <LandingSectionTitle
        id="built-with-title"
        kicker="Built with"
        title="One feature, two halves"
        description="Each module has the same name on both sides, so the screen that registers a patient is easy to trace to the code that stores it."
      />
      <div className="flex flex-wrap items-stretch gap-4">
        {layers.map((layer, index) => (
          <Fragment key={layer.name}>
            <article
              style={{ animationDelay: `${100 + index * 80}ms` }}
              className="flex flex-[1_1_16rem] animate-rise flex-col gap-3.5 rounded-[22px] border border-line bg-surface p-6 shadow-card transition-[translate,box-shadow] duration-200 hover:-translate-y-0.75 hover:shadow-raised"
            >
              <span className="flex size-13 items-center justify-center rounded-2xl bg-primary-soft text-primary-text">
                <Icon name={layer.icon} className="size-6" />
              </span>
              <h3 className="text-[22px] font-extrabold text-ink uppercase font-stretch-expanded">{layer.name}</h3>
              <ul className="flex flex-wrap gap-2">
                {layer.tools.map((tool) => (
                  <li key={tool} className="rounded-full border border-line bg-surface-2 px-3 py-1 text-[13px] font-semibold text-ink">
                    {tool}
                  </li>
                ))}
              </ul>
              <p className="text-[13px] text-muted">{layer.note}</p>
            </article>
            {index < layers.length - 1 && (
              <Icon name="arrowRight" className="hidden size-6.5 self-center text-primary-text lg:block" />
            )}
          </Fragment>
        ))}
      </div>
    </section>
  );
}
