import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icon";

type KeyFiguresProps = {
  figures: { label: string; value: number; detail: string; href: string; icon: IconName }[];
};

// The numbers an admin looks for first, as four signs across the top. Each opens the list it counts.
export function KeyFigures({ figures }: KeyFiguresProps) {
  return (
    <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {figures.map((figure) => (
        <li key={figure.label}>
          <Link
            href={figure.href}
            className="keyline flex h-full flex-col gap-2 rounded-[4px] bg-sign px-4 py-4 text-on-sign no-underline transition-colors hover:bg-door sm:px-5"
          >
            <span className="flex items-center justify-between gap-3">
              <span className="font-display text-[2.6rem] leading-none font-bold">{figure.value}</span>
              <Icon name={figure.icon} className="size-7" />
            </span>
            <span className="leading-tight">
              <span className="block text-lg font-semibold">{figure.label}</span>
              <span className="text-base">{figure.detail}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
