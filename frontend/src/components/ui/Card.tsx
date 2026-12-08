import { cn } from "@/lib/cn";

type CardProps = {
  title?: string;
  description?: string;
  flush?: boolean; // no inner padding, for content that runs edge to edge (tables)
  className?: string;
  children: React.ReactNode;
};

// A surface lifted off the ground by a soft shadow, with a hairline edge for dark mode.
export function Card({ title, description, flush = false, className, children }: CardProps) {
  return (
    <section className={cn("overflow-hidden rounded-[18px] border border-line bg-surface shadow-card", className)}>
      {title && (
        <header className="border-b border-line px-6 py-4">
          <h2 className="text-lg font-bold text-ink">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
        </header>
      )}
      <div className={flush ? undefined : "p-6"}>{children}</div>
    </section>
  );
}
