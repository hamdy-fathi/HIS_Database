import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

type PageHeaderProps = {
  title: string;
  description?: React.ReactNode; // one line beside the title, e.g. "48 registered, newest first."
  actions?: React.ReactNode; // the page's main action, shown on the right
  backLink?: { href: string; label: string }; // e.g. back to the patient list
};

// The page title in the building lettering, with its count beside it and the main action on the right.
export function PageHeader({ title, description, actions, backLink }: PageHeaderProps) {
  return (
    <header className="mb-5 flex animate-rise flex-col gap-3">
      {backLink && (
        <Link
          href={backLink.href}
          className="inline-flex items-center gap-1.5 self-start text-base font-semibold text-ink no-underline hover:underline"
        >
          <Icon name="arrowLeft" className="size-4" />
          {backLink.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
          <h1 className="font-display text-[clamp(2.5rem,4vw,3.5rem)] leading-[1.02] font-bold text-balance text-ink">
            {title}
          </h1>
          {description && <div className="text-muted">{description}</div>}
        </div>
        {actions}
      </div>
    </header>
  );
}
