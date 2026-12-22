import { cn } from "@/lib/cn";

type DashboardPanelProps = {
  title: string;
  description?: string; // what is counted, and over which time
  className?: string; // its columns in the dashboard's grid
  children: React.ReactNode;
};

// One ruled sheet on the dashboard. The sheets of a row are equally tall, so their edges line up.
export function DashboardPanel({ title, description, className, children }: DashboardPanelProps) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-4 rounded-[4px] border-2 border-field-line p-4 sm:p-5", className)}>
      <header>
        <h2 className="font-display text-2xl leading-tight font-bold">{title}</h2>
        {description && <p className="text-base text-muted">{description}</p>}
      </header>
      {children}
    </section>
  );
}
