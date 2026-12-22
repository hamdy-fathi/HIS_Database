import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusToast } from "@/components/ui/StatusToast";
import { parseId } from "@/lib/form-data";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { getDoctorRecord } from "@/modules/doctors/api";
import { DoctorForm } from "@/modules/doctors/components/DoctorForm";
import { DoctorSchedulePanels } from "@/modules/doctors/components/DoctorSchedulePanels";
import { SCHEDULE_DONE_MESSAGES } from "@/modules/doctors/labels";

type EditDoctorViewProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?hours= &done=
};

// The admin's page for one doctor: their record and profile, then their clinic hours and calendar.
export async function EditDoctorView({ params, searchParams }: EditDoctorViewProps) {
  const [{ id }, { hours, done }] = await Promise.all([params, searchParams]);
  const doctorId = parseId(id);
  const [doctor, user] = await Promise.all([doctorId ? getDoctorRecord(doctorId) : null, getCurrentUser()]);
  if (!doctor) notFound();

  const profileUrl = `/doctors/${doctor.id}`;
  const pageHref = `${profileUrl}/edit`;
  const message = SCHEDULE_DONE_MESSAGES[String(done)];
  return (
    <>
      <PageHeader backLink={{ href: profileUrl, label: "Back to their profile" }} title="Edit doctor" />
      <DoctorForm doctorId={doctor.id} values={doctor} photoUrl={doctor.photoUrl} cancelHref={profileUrl} />
      {can(user, "manageDoctorSchedules") && <DoctorSchedulePanels owner={doctor.id} editingId={parseId(hours)} pageHref={pageHref} />}
      {message && <StatusToast dismissHref={pageHref}>{message}</StatusToast>}
    </>
  );
}
