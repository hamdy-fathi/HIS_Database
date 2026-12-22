import { services } from "@/config/services";

// The directory board in the lobby: what the department does and when.
export function LandingServices() {
  return (
    <section id="services" aria-labelledby="services-title" className="scroll-mt-4 bg-page px-[5%] py-16">
      <div className="mx-auto max-w-[1340px]">
        <h2 id="services-title" className="font-display text-[clamp(2.6rem,5.2vw,5rem)] leading-[1.02] font-bold text-ink">
          What we do here
        </h2>
        <dl className="mt-10 border-[14px] border-wood bg-sign px-5 text-on-sign outline-2 outline-wood-dark sm:px-9">
          {services.map((service) => (
            <div
              key={service.name}
              className="grid gap-x-8 gap-y-1.5 border-b-2 border-white/25 py-6 last:border-b-0 lg:grid-cols-[4fr_6fr_3fr] lg:items-baseline"
            >
              <dt className="font-display text-[clamp(1.9rem,3vw,2.75rem)] leading-none font-bold">{service.name}</dt>
              <dd className="max-w-[48ch] text-xl">{service.description}</dd>
              <dd className="font-semibold text-balance text-sun">{service.when}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
