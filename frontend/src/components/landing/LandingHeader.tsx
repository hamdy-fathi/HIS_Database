import { DirectoryMenu } from "@/components/layout/DirectoryMenu";
import { HangingSign } from "@/components/ui/HangingSign";
import { Logo } from "@/components/ui/Logo";
import { ThemeSwitch } from "@/components/ui/ThemeSwitch";

type LandingHeaderProps = {
  sections: { label: string; href: string }[]; // the parts of the page, e.g. { label: "Doctors", href: "#doctors" }
  canRegister: boolean;
  signIn: React.ReactNode; // the brick sign on the right: sign in, or back in for people already signed in
};

// The home page's signs, hanging over the first room of the tour. Narrow screens get the
// directory board instead, like the pages inside.
export function LandingHeader({ sections, canRegister, signIn }: LandingHeaderProps) {
  return (
    <header className="absolute inset-x-0 top-0 z-20 flex items-start gap-3 px-[3.4%] sm:gap-4">
      <nav aria-label="Main" className="flex items-start gap-4">
        <HangingSign href="/" tone="plaque" aria-label="HIS home" className="mt-5 py-1 pr-4 pl-3">
          <Logo />
        </HangingSign>
        {sections.map((section) => (
          <HangingSign key={section.href} href={section.href} size="small" className="mt-5 max-lg:hidden">
            {section.label}
          </HangingSign>
        ))}
      </nav>
      <div className="ml-auto flex items-start gap-3">
        <ThemeSwitch compact className="mt-5 max-lg:hidden" />
        <DirectoryMenu
          items={canRegister ? [...sections, { label: "Register as a patient", href: "/register" }] : sections}
          className="lg:hidden"
        />
        {signIn}
      </div>
    </header>
  );
}
