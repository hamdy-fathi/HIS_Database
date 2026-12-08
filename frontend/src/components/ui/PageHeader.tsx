import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

type PageHeaderProps = {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode; // the page's main action, shown on the right
  backLink?: { href: string; label: string }; // e.g. back to the patient list
};

export function PageHeader({ title, description, actions, backLink }: PageHeaderProps) {
  return (
    <header className="mb-6">
      {backLink && (
        <Link
          href={backLink.href}
          className="-ml-1 mb-3 inline-flex items-center gap-1.5 rounded-md px-1 text-sm font-semibold text-primary-700 hover:text-primary-900 hover:underline"
        >
          <Icon name="arrowLeft" className="size-4" />
          {backLink.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl leading-tight font-bold tracking-tight text-balance text-slate-950">{title}</h1>
          {description && <div className="mt-1.5 text-slate-600">{description}</div>}
        </div>
        {actions}
      </div>
    </header>
  );
}
