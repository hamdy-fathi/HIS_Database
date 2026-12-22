import { HangingSign } from "@/components/ui/HangingSign";
import { Logo } from "@/components/ui/Logo";
import { ThemeSwitch } from "@/components/ui/ThemeSwitch";
import { cn } from "@/lib/cn";

const sections: { label: string; href: string; className?: string }[] = [
  { label: "The record", href: "#record" },
  { label: "The building", href: "#building" },
  { label: "Team", href: "#team" },
  // From xl only: below that, a fourth sign pushes "Staff sign in" off the screen.
  { label: "Contact", href: "#contact", className: "max-xl:hidden" },
];

// The landing page's signs, hanging over the first room of the tour.
export function LandingHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-20 flex items-start gap-5 px-[3.4%]">
      <nav aria-label="Main" className="flex items-start gap-5">
        <HangingSign href="/" tone="plaque" aria-label="HIS home" className="mt-5 py-1 pr-4 pl-3">
          <Logo />
        </HangingSign>
        {sections.map((section) => (
          <HangingSign key={section.href} href={section.href} className={cn("mt-5 max-md:hidden", section.className)}>
            {section.label}
          </HangingSign>
        ))}
      </nav>
      <div className="ml-auto flex items-start gap-4">
        <ThemeSwitch className="mt-5 max-sm:hidden" />
        <HangingSign href="/login" tone="exit" className="mt-5">
          Staff sign in
        </HangingSign>
      </div>
    </header>
  );
}
