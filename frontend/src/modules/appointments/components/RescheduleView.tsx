import { notFound } from "next/navigation";
import { PageColumns } from "@/components/ui/PageColumns";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatDateTime, getHospitalDate, getHospitalTime, getMinutesBetween } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { getAppointmentById, getFreeTimes } from "@/modules/appointments/api";
import { BookingFreeTimes } from "@/modules/appointments/components/BookingFreeTimes";
import { RescheduleForm } from "@/modules/appointments/components/RescheduleForm";
import { getAppointmentUrl } from "@/modules/appointments/list-url";
import { formatDoctorName } from "@/modules/doctors/types";
import { PatientIdentity } from "@/modules/patients/components/PatientIdentity";

type RescheduleViewProps = {
  params: Promise<{ id: string }>;
};

// Moves a booked visit to another time, with the same patient and doctor.
export async function RescheduleView({ params }: RescheduleViewProps) {
  const appointmentId = parseId((await params).id);
  const appointment = appointmentId ? await getAppointmentById(appointmentId) : null;
  if (!appointment || appointment.status !== "booked") notFound();

  return (
    <>
      <PageHeader backLink={{ href: getAppointmentUrl(appointment.id), label: "Back to the visit" }} title="Reschedule visit" />
      <PageColumns
        aside={<BookingFreeTimes freeTimes={await getFreeTimes([appointment.doctor])} doctorId={appointment.doctor.id} />}
      >
        <div className="mb-7 flex flex-col gap-4">
          <PatientIdentity patient={appointment.patient} detail={formatDoctorName(appointment.doctor)} />
          <p>
            Now booked for <span className="font-semibold">{formatDateTime(appointment.scheduledAt)}</span>.
          </p>
        </div>
        <RescheduleForm
          appointmentId={appointment.id}
          doctorId={appointment.doctor.id}
          currentTime={{
            date: getHospitalDate(appointment.scheduledAt),
            time: getHospitalTime(appointment.scheduledAt),
            minutes: String(getMinutesBetween(appointment.scheduledAt, appointment.endsAt)),
          }}
          today={getHospitalDate(new Date())}
        />
      </PageColumns>
    </>
  );
}
