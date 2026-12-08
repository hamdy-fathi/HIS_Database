import { cn } from "@/lib/cn";

type CardProps = {
  title?: string;
  description?: string;
  flush?: boolean; // no inner padding, for content that runs edge to edge (tables)
  className?: string;
  children: React.ReactNode;
};

// A white surface lifted off the blue-white ground by a soft shadow.
export function Card({ title, description, flush = false, className, children }: CardProps) {
  return (
    <section className={cn("overflow-hidden rounded-xl bg-white shadow-card ring-1 ring-slate-900/5", className)}>
      {title && (
        <header className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-slate-600">{description}</p>}
        </header>
      )}
      <div className={flush ? undefined : "p-6"}>{children}</div>
    </section>
  );
}
