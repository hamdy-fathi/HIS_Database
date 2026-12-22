import Link from "next/link";

type RowLinkProps = {
  href: string;
  children: React.ReactNode; // what the row is about, e.g. the patient's name
};

// The link of a DataTable row. It stretches over the whole row (after:inset-0), so a click anywhere
// opens it, while it stays a real link: keyboard, middle-click and screen readers work.
export function RowLink({ href, children }: RowLinkProps) {
  return (
    <Link
      href={href}
      className="font-semibold text-ink no-underline after:absolute after:inset-0 hover:underline focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-focus"
    >
      {children}
    </Link>
  );
}
