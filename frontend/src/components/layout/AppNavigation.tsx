"use client"; // reads the current URL to mark the sign of the page you are on

import { usePathname } from "next/navigation";
import { NavigationSigns } from "@/components/layout/NavigationSigns";

// The signs with the current page marked. Reads the URL, so AppHeader renders it inside <Suspense>.
export function AppNavigation() {
  return <NavigationSigns currentPath={usePathname()} />;
}
