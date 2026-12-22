import { DirectoryMenu } from "@/components/layout/DirectoryMenu";
import { NavigationSigns } from "@/components/layout/NavigationSigns";
import { ThemeSwitch } from "@/components/ui/ThemeSwitch";
import { mainNavigation } from "@/config/navigation";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { LogoutButton } from "@/modules/auth/components/LogoutButton";

// The signs this person may follow, by role. Hiding a sign is a courtesy, not the lock: every page
// checks the role itself (requireAccess).
// Reads the session cookie, so it must be rendered inside a <Suspense> boundary.
export async function UserNavigation() {
  const user = await getCurrentUser();
  const items = mainNavigation.filter((item) => can(user, item.permission));

  return (
    <>
      <NavigationSigns items={items} />
      <div className="hidden items-start gap-3 xl:flex">
        <ThemeSwitch compact className="mt-5" />
        <LogoutButton className="mt-5" />
      </div>
      <DirectoryMenu items={items} className="xl:hidden">
        <LogoutButton />
      </DirectoryMenu>
    </>
  );
}
