"use client"; // opens and closes the directory board

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { getSignClasses } from "@/components/ui/HangingSign";
import { Icon } from "@/components/ui/Icon";
import { ThemeSwitch } from "@/components/ui/ThemeSwitch";
import { isCurrentSection, type NavigationItem } from "@/config/navigation";
import { cn } from "@/lib/cn";

type DirectoryMenuProps = {
  items: Pick<NavigationItem, "label" | "href" | "alsoMarks">[]; // only the pages this person may open
  className: string; // from which width the signs hang side by side instead, e.g. "xl:hidden"
  children?: React.ReactNode; // at the foot of the board, e.g. Log out
};

// Where the signs don't fit side by side, one Menu sign opens the department's directory board:
// the list of rooms you find in a hospital's lobby. A <dialog>, so it keeps the focus and closes with Escape.
export function DirectoryMenu({ items, className, children }: DirectoryMenuProps) {
  const boardRef = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const close = () => boardRef.current?.close();

  return (
    <div className={className}>
      <button type="button" onClick={() => boardRef.current?.showModal()} className={cn(getSignClasses({ size: "small" }), "mt-5 gap-2")}>
        <Icon name="menu" className="size-5" />
        Menu
      </button>
      <dialog
        ref={boardRef}
        aria-label="Menu"
        onClick={(event) => event.target === boardRef.current && close()}
        className="mx-auto mt-4 mb-auto max-h-[calc(100dvh-2rem)] w-[min(100%-1.5rem,30rem)] -translate-y-6 overflow-y-auto rounded-[6px] bg-sign p-0 text-on-sign opacity-0 transition-[opacity,translate,display,overlay] transition-discrete duration-220 ease-out-soft backdrop:bg-overlay open:translate-y-0 open:opacity-100 starting:open:-translate-y-6 starting:open:opacity-0"
      >
        <div className="flex items-center justify-between gap-4 border-b-2 border-white/25 py-3 pr-3 pl-5">
          <p className="font-display text-2xl font-bold">Where to?</p>
          <button
            type="button"
            onClick={close}
            aria-label="Close menu"
            className="grid size-12 cursor-pointer place-items-center rounded-[4px] hover:bg-door focus-visible:outline-sun"
          >
            <Icon name="x" className="size-6" />
          </button>
        </div>
        <nav aria-label="Main">
          <ul className="p-2">
            {items.map((item) => {
              const isCurrent = isCurrentSection(item, path);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={close}
                    aria-current={isCurrent ? "page" : undefined}
                    className={cn(
                      "flex min-h-12 items-center rounded-[4px] px-3 font-display text-[21px] font-semibold no-underline focus-visible:-outline-offset-3 focus-visible:outline-sun",
                      isCurrent ? "bg-sign-current text-navy" : "hover:bg-door",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-white/25 p-3 pl-4">
          <ThemeSwitch />
          {children}
        </div>
      </dialog>
    </div>
  );
}
