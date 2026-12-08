import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

type PageHeaderProps = {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode; // the page's main action, shown on the right
  backLink?: { href: string; label: string }; // e.g. back to the patient list
};

// Page titles use the expanded capitals of the brand lettering.
// relative z-10: an animated element is its own layer, so without this the cards below would cover
// anything that opens from the header (e.g. the list's help popover).
export function PageHeader({ title, description, actions, backLink }: PageHeaderProps) {
  return (
    <header className="relative z-10 mb-6 flex animate-rise flex-col gap-3.5">
      {backLink && (
        <Link
          href={backLink.href}
          className="inline-flex items-center gap-1.5 self-start rounded-md text-sm font-bold text-primary-text no-underline hover:underline"
        >
          <Icon name="arrowLeft" className="size-4" />
          {backLink.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-[clamp(2rem,4vw,2.75rem)] leading-none font-extrabold tracking-tight text-balance text-ink uppercase font-stretch-expanded">
            {title}
          </h1>
          {description && <div className="text-base text-ink-2">{description}</div>}
        </div>
        {actions}
      </div>
    </header>
  );
}
