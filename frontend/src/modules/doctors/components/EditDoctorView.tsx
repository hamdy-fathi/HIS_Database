import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { parseId } from "@/lib/form-data";
import { getDoctorById, getDoctorForEdit } from "@/modules/doctors/api";
import { DoctorForm } from "@/modules/doctors/components/DoctorForm";

type EditDoctorViewProps = {
  params: Promise<{ id: string }>;
};

export async function EditDoctorView({ params }: EditDoctorViewProps) {
  const doctorId = parseId((await params).id);
  const [doctor, values] = doctorId ? await Promise.all([getDoctorById(doctorId), getDoctorForEdit(doctorId)]) : [null, null];
  if (!doctor || !values) notFound();

  const profileUrl = `/doctors/${doctor.id}`;
  return (
    <>
      <PageHeader backLink={{ href: profileUrl, label: "Back to their profile" }} title="Edit doctor" />
      <DoctorForm doctorId={doctor.id} values={values} photoUrl={doctor.photoUrl} cancelHref={profileUrl} />
    </>
  );
}
