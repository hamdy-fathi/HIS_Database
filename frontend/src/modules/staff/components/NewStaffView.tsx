import { PageHeader } from "@/components/ui/PageHeader";
import { isAvailable } from "@/modules/auth/permissions";
import { StaffForm } from "@/modules/staff/components/StaffForm";

// The real API can add staff but not list them, so there the way back is the doctors page.
export function NewStaffView() {
  const backLink = isAvailable("viewStaffList")
    ? { href: "/staff", label: "Back to staff accounts" }
    : { href: "/doctors", label: "Back to doctors" };
  return (
    <>
      <PageHeader backLink={backLink} title="Add staff account" />
      <StaffForm staffId={null} values={null} cancelHref={backLink.href} />
    </>
  );
}
