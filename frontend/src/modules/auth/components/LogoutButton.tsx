import { getSignClasses } from "@/components/ui/HangingSign";
import { logOutAction } from "@/modules/auth/actions";

// The brick sign at the end of the header: leaving the department.
export function LogoutButton() {
  return (
    <form action={logOutAction}>
      <button type="submit" className={`${getSignClasses({ tone: "exit" })} mt-5`}>
        Log out
      </button>
    </form>
  );
}
