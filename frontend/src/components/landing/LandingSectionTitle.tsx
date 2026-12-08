import { cn } from "@/lib/cn";

type LandingSectionTitleProps = {
  id: string; // the heading's id, so its section can be labelled by it
  kicker: string; // the small line above, e.g. "How it works"
  title: string;
  description: string;
  centered?: boolean;
};

// The heading that opens each landing section: a small teal kicker, then big expanded capitals.
export function LandingSectionTitle({ id, kicker, title, description, centered = false }: LandingSectionTitleProps) {
  return (
    <div className={cn("flex flex-col gap-3.5", centered && "items-center text-center")}>
      <p className="text-xs font-bold tracking-[0.16em] text-primary-text uppercase font-stretch-expanded">{kicker}</p>
      <h2
        id={id}
        className="text-[clamp(2rem,4vw,3.2rem)] leading-[0.98] font-extrabold tracking-tight text-ink uppercase font-stretch-expanded"
      >
        {title}
      </h2>
      <p className="max-w-2xl text-lg text-ink-2">{description}</p>
    </div>
  );
}
