import { AppIdentity } from "@/components/layout/AppIdentity";
import { BrandHeadline } from "@/components/ui/BrandHeadline";
import { getButtonClasses } from "@/components/ui/Button";
import { HeartbeatLine } from "@/components/ui/HeartbeatLine";
import { Icon } from "@/components/ui/Icon";
import { ThemeSwitch } from "@/components/ui/ThemeSwitch";
import { DEPARTMENT_NAME, HOSPITAL_NAME } from "@/config/app";

const pageLinks = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Built with", href: "#built-with" },
  { label: "Team", href: "#team" },
];

type LandingHeroProps = {
  preview: React.ReactNode; // a picture of the product, e.g. the patient list with sample patients
};

// The deep teal top of the landing page: the page's links, the big lettering, the two ways in,
// a preview of the product, and the heartbeat line along the bottom.
export function LandingHero({ preview }: LandingHeroProps) {
  return (
    <header className="relative overflow-hidden bg-brand bg-dots text-brand-ink">
      <div className="relative z-20 mx-auto flex max-w-295 flex-wrap items-center gap-x-8 gap-y-4 px-4 pt-6.5 sm:px-10">
        <div className="animate-fade">
          <AppIdentity />
        </div>
        <nav aria-label="Page" className="ml-auto hidden animate-fade items-center gap-6 md:flex">
          {pageLinks.map((link) => (
            <a key={link.href} href={link.href} className="font-semibold text-brand-muted no-underline transition-colors hover:text-brand-ink">
              {link.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex animate-fade flex-wrap items-center gap-3 md:ml-0">
          <ThemeSwitch className="w-48" />
          <a href="#sign-in" className={getButtonClasses({ variant: "onBrand", size: "small" })}>
            <Icon name="lock" className="size-4" />
            Sign in
          </a>
        </div>
      </div>

      <div className="relative z-10 mx-auto flex max-w-295 flex-wrap items-center gap-14 px-4 pt-18 pb-38 sm:px-10">
        <div className="flex flex-[1_1_28rem] animate-rise flex-col gap-6.5">
          <p className="flex items-center gap-2.5 text-xs font-bold tracking-[0.16em] text-brand-muted uppercase font-stretch-expanded">
            <span className="size-2.5 animate-beacon rounded-full bg-beacon" />
            Hospital Information System
          </p>
          <BrandHeadline className="text-[clamp(3rem,5.4vw,5.1rem)]" />
          <p className="max-w-lg text-lg text-brand-muted">
            Register the {DEPARTMENT_NAME}&apos;s patients at {HOSPITAL_NAME}, then find them again by name or ID.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="#sign-in" className={getButtonClasses({ size: "large" })}>
              Staff sign in
              <Icon name="arrowRight" className="size-[18px] transition-transform duration-200 group-hover:translate-x-0.5" />
            </a>
            <a href="#how-it-works" className={getButtonClasses({ variant: "onBrand", size: "large" })}>
              See how it works
            </a>
          </div>
        </div>
        <div className="flex-[1_1_27rem]">{preview}</div>
      </div>

      <HeartbeatLine className="absolute inset-x-0 bottom-10 h-28 opacity-60" />
    </header>
  );
}
