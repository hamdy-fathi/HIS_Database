import { cn } from "@/lib/cn";

type LandingStatsProps = {
  stats: { value: string; label: string }[];
};

// A strip of facts about the system that overlaps the bottom of the hero.
export function LandingStats({ stats }: LandingStatsProps) {
  return (
    <section
      aria-label="HIS in numbers"
      className="relative z-30 -mt-15 flex flex-wrap overflow-hidden rounded-[22px] border border-line bg-surface shadow-raised"
    >
      {stats.map((stat, index) => (
        <div
          key={stat.label}
          style={{ animationDelay: `${100 + index * 60}ms` }}
          className={cn("flex flex-[1_1_12rem] animate-rise flex-col gap-1.5 px-6 py-5.5", index > 0 && "border-l border-line")}
        >
          <span className="text-[44px] leading-none font-extrabold text-primary-text font-stretch-expanded">{stat.value}</span>
          <span className="text-sm text-ink-2">{stat.label}</span>
        </div>
      ))}
    </section>
  );
}
