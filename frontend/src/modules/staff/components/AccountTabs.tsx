import { ViewTabs } from "@/components/ui/ViewTabs";

type AccountTabsProps = {
  current: "doctors" | "staff";
  children?: React.ReactNode; // the list's search
};

// The two lists of accounts an admin looks after. Everyone else only has the doctors.
export function AccountTabs({ current, children }: AccountTabsProps) {
  return (
    <ViewTabs
      label="Accounts"
      views={[
        { label: "Doctors", href: "/doctors" },
        { label: "Staff accounts", href: "/staff" },
      ]}
      currentHref={`/${current}`}
    >
      {children}
    </ViewTabs>
  );
}
