import { PageHeader } from "@/components/ui/PageHeader";
import { StaffForm } from "@/modules/staff/components/StaffForm";

export function NewStaffView() {
  const backLink = { href: "/staff", label: "Back to staff accounts" };
  return (
    <>
      <PageHeader backLink={backLink} title="Add staff account" />
      <StaffForm staffId={null} values={null} cancelHref={backLink.href} />
    </>
  );
}
