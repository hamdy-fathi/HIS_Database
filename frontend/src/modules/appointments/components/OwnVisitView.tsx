import { PageHeader } from "@/components/ui/PageHeader";
import { parseId } from "@/lib/form-data";
import { getFreeTimes } from "@/modules/appointments/api";
import { OwnVisitForm } from "@/modules/appointments/components/OwnVisitForm";
import { getDoctors } from "@/modules/doctors/api";

type OwnVisitViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?doctor= from a doctor's profile
};

// A patient books their own visit. All it is given of other people's visits is which times are left.
export async function OwnVisitView({ searchParams }: OwnVisitViewProps) {
  const doctorId = parseId((await searchParams).doctor);
  return (
    <>
      <PageHeader title="Book visit" description="A consultation of 30 minutes. Your doctor books any follow-up." />
      <OwnVisitForm freeTimes={await getFreeTimes(await getDoctors())} initialDoctorId={doctorId} />
    </>
  );
}
