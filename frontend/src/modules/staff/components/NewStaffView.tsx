import { PageHeader } from "@/components/ui/PageHeader";
import { StaffForm } from "@/modules/staff/components/StaffForm";

export function NewStaffView() {
  return (
    <>
      <PageHeader backLink={{ href: "/staff", label: "Back to staff accounts" }} title="Add staff account" />
      <StaffForm staffId={null} values={null} />
    </>
  );
}
