import { getSignClasses } from "@/components/ui/HangingSign";
import { cn } from "@/lib/cn";
import { logOutAction } from "@/modules/auth/actions";

type LogoutButtonProps = {
  className?: string;
};

// The brick sign at the end of the header: leaving the department.
export function LogoutButton({ className }: LogoutButtonProps) {
  return (
    <form action={logOutAction}>
      <button type="submit" className={cn(getSignClasses({ tone: "exit", size: "small", hanging: Boolean(className) }), className)}>
        Log out
      </button>
    </form>
  );
}
