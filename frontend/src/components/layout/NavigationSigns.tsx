import { HangingSign } from "@/components/ui/HangingSign";
import { mainNavigation } from "@/config/navigation";

type NavigationSignsProps = {
  currentPath: string | null; // null while the URL is not known yet: no sign is marked
};

// One hanging sign per section; the current one is mustard.
export function NavigationSigns({ currentPath }: NavigationSignsProps) {
  return mainNavigation.map((item) => (
    <HangingSign
      key={item.href}
      href={item.href}
      current={currentPath !== null && (currentPath === item.href || currentPath.startsWith(`${item.href}/`))}
      className="mt-5"
    >
      {item.label}
    </HangingSign>
  ));
}
