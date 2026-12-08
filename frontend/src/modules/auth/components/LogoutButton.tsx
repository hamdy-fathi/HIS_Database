import { Icon } from "@/components/ui/Icon";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { logOutAction } from "@/modules/auth/actions";

// Sits on the blue rail, so it uses the "on blue" quiet style.
export function LogoutButton() {
  return (
    <form action={logOutAction}>
      <SubmitButton variant="inverseQuiet" size="small" pendingLabel="Logging out…" className="-ml-3">
        <Icon name="logOut" className="size-4" />
        Log out
      </SubmitButton>
    </form>
  );
}
