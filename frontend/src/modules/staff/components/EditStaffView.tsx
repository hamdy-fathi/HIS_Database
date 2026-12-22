import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { parseId } from "@/lib/form-data";
import { getStaffForEdit } from "@/modules/staff/api";
import { StaffForm } from "@/modules/staff/components/StaffForm";

type EditStaffViewProps = {
  params: Promise<{ id: string }>;
};

export async function EditStaffView({ params }: EditStaffViewProps) {
  const staffId = parseId((await params).id);
  const values = staffId ? await getStaffForEdit(staffId) : null;
  if (!values) notFound();

  return (
    <>
      <PageHeader backLink={{ href: "/staff", label: "Back to staff accounts" }} title="Edit staff account" />
      <StaffForm staffId={staffId} values={values} cancelHref="/staff" />
    </>
  );
}
