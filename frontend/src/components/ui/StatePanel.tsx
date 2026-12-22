import { cn } from "@/lib/cn";

type StatePanelProps = {
  picture: React.ReactNode; // a small drawing from the illustration kit, e.g. a closed door
  title: string;
  titleAs?: "h1" | "h2" | "p"; // h1 when the panel is the whole page (not found, error)
  description: string;
  actions?: React.ReactNode;
  className?: string;
};

// A message with one clear next step: empty lists, missing records, failed pages.
export function StatePanel({ picture, title, titleAs: Title = "p", description, actions, className }: StatePanelProps) {
  return (
    <div className={cn("flex animate-rise flex-col items-center gap-3 text-center", className)}>
      <div className="mb-2">{picture}</div>
      <Title className="font-display text-4xl leading-tight font-bold text-balance text-ink">{title}</Title>
      <p className="max-w-md text-muted">{description}</p>
      {actions && <div className="mt-4 flex flex-wrap justify-center gap-3">{actions}</div>}
    </div>
  );
}
