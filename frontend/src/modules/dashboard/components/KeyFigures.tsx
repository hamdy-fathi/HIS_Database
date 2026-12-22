import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icon";

type KeyFiguresProps = {
  figures: { label: string; value: number; detail: string; href: string | null; icon: IconName }[]; // href null: no list this person can open
};

const signClasses = "keyline flex h-full flex-col gap-2 rounded-[4px] bg-sign px-4 py-4 text-on-sign no-underline sm:px-5";

// The numbers an admin looks for first, as four signs across the top. Each opens the list it counts.
export function KeyFigures({ figures }: KeyFiguresProps) {
  return (
    <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {figures.map((figure) => {
        const content = (
          <>
            <span className="flex items-center justify-between gap-3">
              <span className="font-display text-[2.6rem] leading-none font-bold">{figure.value}</span>
              <Icon name={figure.icon} className="size-7" />
            </span>
            <span className="leading-tight">
              <span className="block text-lg font-semibold">{figure.label}</span>
              <span className="text-base">{figure.detail}</span>
            </span>
          </>
        );
        return (
          <li key={figure.label}>
            {figure.href ? (
              <Link href={figure.href} className={`${signClasses} transition-colors hover:bg-door`}>
                {content}
              </Link>
            ) : (
              <div className={signClasses}>{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
