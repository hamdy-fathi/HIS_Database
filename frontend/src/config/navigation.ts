import type { IconName } from "@/components/ui/Icon";

// The links in the blue rail. To add a page to the navigation, add one line here.
export const mainNavigation: { label: string; href: string; icon: IconName }[] = [
  { label: "Patients", href: "/patients", icon: "users" },
];
