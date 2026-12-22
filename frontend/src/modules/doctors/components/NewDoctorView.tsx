import { PageHeader } from "@/components/ui/PageHeader";
import { DoctorForm } from "@/modules/doctors/components/DoctorForm";

export function NewDoctorView() {
  return (
    <>
      <PageHeader backLink={{ href: "/doctors", label: "Back to doctors" }} title="Add doctor" />
      <DoctorForm doctorId={null} values={null} photoUrl={null} cancelHref="/doctors" />
    </>
  );
}
