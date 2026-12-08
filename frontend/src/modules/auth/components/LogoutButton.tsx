import { Icon } from "@/components/ui/Icon";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { logOutAction } from "@/modules/auth/actions";

// Sits on the sidebar, so it uses the quiet "on side" style: an icon, named for screen readers.
export function LogoutButton() {
  return (
    <form action={logOutAction}>
      <SubmitButton variant="onSide" size="small" pendingLabel="…" aria-label="Log out" className="w-10 px-0">
        <Icon name="logOut" className="size-[18px]" />
      </SubmitButton>
    </form>
  );
}
