import Link from "next/link";
import { Suspense } from "react";
import { getButtonClasses } from "@/components/ui/Button";
import { HangingSign } from "@/components/ui/HangingSign";
import { mainNavigation } from "@/config/navigation";
import { getCurrentUser } from "@/modules/auth/api";
import { getHomePath } from "@/modules/auth/permissions";
import type { User } from "@/modules/auth/types";

type SignInLinkProps = {
  look: "sign" | "button"; // the brick sign in the landing header, or the large button in the night scene
  className?: string;
};

// The landing page's way in: to sign-in, or straight to their start page for people already signed in.
// The page itself stays static: it says "Sign in" until the session cookie has been read.
export function SignInLink(props: SignInLinkProps) {
  return (
    <Suspense fallback={<WayIn {...props} user={null} />}>
      <SessionWayIn {...props} />
    </Suspense>
  );
}

async function SessionWayIn(props: SignInLinkProps) {
  return <WayIn {...props} user={await getCurrentUser()} />;
}

function WayIn({ look, className, user }: SignInLinkProps & { user: User | null }) {
  const href = user ? getHomePath(user) : "/login";

  if (look === "button") {
    return (
      <Link href={href} className={getButtonClasses({ size: "large" })}>
        {user ? `Continue as ${user.fullName.split(" ")[0]}` : "Sign in"}
      </Link>
    );
  }

  // The sign names the page it leads to, as that page's own sign does inside ("Dashboard", "My record").
  // On phones it shares the width with the logo and the Menu sign, so there it says "Enter".
  const placeName = mainNavigation.find((item) => item.href === href)?.label;
  return (
    <HangingSign href={href} tone="exit" size="small" className={className}>
      {user ? (
        <>
          <span className="max-sm:hidden">{placeName ?? "Enter"}</span>
          <span className="sm:hidden">Enter</span>
        </>
      ) : (
        "Sign in"
      )}
    </HangingSign>
  );
}
