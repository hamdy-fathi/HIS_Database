import Link from "next/link";
import { cn } from "@/lib/cn";

const toneClasses = {
  sign: "keyline bg-sign text-on-sign", // a navy enamel sign
  current: "keyline bg-sign-current text-navy", // the page you are on
  exit: "keyline bg-plate text-on-plate", // leaving: log out, or going in: staff sign in
  plaque: "bg-plaque text-navy", // the white plaque that carries the logo
};

type SignStyle = {
  tone?: keyof typeof toneClasses;
  hanging?: boolean; // draws the two rods up to the ceiling; off when the sign stands on its own
};

// Shared so a form button (e.g. Log out) can look exactly like a hanging sign.
export function getSignClasses({ tone = "sign", hanging = true }: SignStyle = {}) {
  return cn(
    "inline-flex min-h-12 shrink-0 origin-[50%_-20px] items-center justify-center rounded-[4px] px-5 font-display text-[19px] leading-none font-semibold whitespace-nowrap no-underline",
    "cursor-pointer hover:animate-sway disabled:cursor-not-allowed",
    hanging && "hang",
    toneClasses[tone],
  );
}

type HangingSignProps = SignStyle & {
  href: string;
  current?: boolean; // marks the link as the current page (mustard, aria-current)
  className?: string;
  children: React.ReactNode;
  "aria-label"?: string;
};

// The navigation: enamel signs hanging from the ceiling, as in a hospital corridor.
export function HangingSign({ href, current = false, tone, hanging, className, children, ...props }: HangingSignProps) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn(getSignClasses({ tone: current ? "current" : tone, hanging }), className)}
      {...props}
    >
      {children}
    </Link>
  );
}
