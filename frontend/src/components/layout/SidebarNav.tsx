"use client"; // needs usePathname() to highlight the current page

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { mainNavigation } from "@/config/navigation";
import { cn } from "@/lib/cn";

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {mainNavigation.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex h-11.5 items-center gap-2.5 rounded-[10px] px-3 text-[15px] font-semibold no-underline transition-colors duration-150",
              isActive ? "bg-side-active text-side-active-ink" : "text-side-muted hover:bg-side-hover hover:text-side-ink",
            )}
          >
            <Icon name={item.icon} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
