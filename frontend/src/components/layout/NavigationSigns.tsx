"use client"; // reads the current URL to mark the sign of the page you are on

import { usePathname } from "next/navigation";
import { HangingSign } from "@/components/ui/HangingSign";
import { isCurrentSection, type NavigationItem } from "@/config/navigation";

type NavigationSignsProps = {
  items: NavigationItem[]; // only the pages this person may open
};

// One hanging sign per section, side by side on wide screens; the current one is mustard.
// Narrower screens get the same list on the directory board (DirectoryMenu).
export function NavigationSigns({ items }: NavigationSignsProps) {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="hidden items-start gap-1.5 xl:flex">
      {items.map((item) => (
        <HangingSign key={item.href} href={item.href} current={isCurrentSection(item, path)} size="small" className="mt-5">
          {item.label}
        </HangingSign>
      ))}
    </nav>
  );
}
