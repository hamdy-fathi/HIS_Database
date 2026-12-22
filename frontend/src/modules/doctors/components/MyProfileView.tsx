import Link from "next/link";
import { notFound } from "next/navigation";
import { Board } from "@/components/ui/Board";
import { getButtonClasses } from "@/components/ui/Button";
import { DetailList } from "@/components/ui/DetailList";
import { FormColumns } from "@/components/ui/FormColumns";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusToast } from "@/components/ui/StatusToast";
import { formatDate } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { getDoctorRecord } from "@/modules/doctors/api";
import { DoctorPortrait } from "@/modules/doctors/components/DoctorPortrait";
import { DoctorSchedulePanels } from "@/modules/doctors/components/DoctorSchedulePanels";
import { OwnProfileForm } from "@/modules/doctors/components/OwnProfileForm";
import { SCHEDULE_DONE_MESSAGES } from "@/modules/doctors/labels";
import { formatDoctorName } from "@/modules/doctors/types";

type MyProfileViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?hours= &done=
};

const PAGE_HREF = "/my-profile";

// The signed-in doctor's own page: the record the admin keeps, what they may change themselves,
// and their clinic hours and calendar.
export async function MyProfileView({ searchParams }: MyProfileViewProps) {
  const [{ hours, done }, doctor] = await Promise.all([searchParams, getDoctorRecord("me")]);
  if (!doctor) notFound();
  const message = SCHEDULE_DONE_MESSAGES[String(done)];

  return (
    <>
      <PageHeader
        title="My profile"
        description={doctor.specialty}
        actions={
          <Link href={`/doctors/${doctor.id}`} className={getButtonClasses({ variant: "quiet" })}>
            See what patients see
          </Link>
        }
      />
      <div className="animate-rise">
        <FormColumns>
          <Board className="flex flex-col gap-6 sm:p-7">
            <div className="flex items-end gap-5">
              <DoctorPortrait doctor={doctor} className="w-28 shrink-0" />
              <div className="min-w-0">
                <p className="font-display text-3xl leading-tight font-bold wrap-anywhere">{formatDoctorName(doctor)}</p>
                <p className="text-muted">{doctor.email}</p>
              </div>
            </div>
            <DetailList
              details={[
                { label: "Specialty", value: doctor.specialty },
                { label: "National ID", value: doctor.nationalId },
                { label: "Sex", value: doctor.sex === "female" ? "Female" : "Male" },
                { label: "Date of birth", value: formatDate(doctor.dateOfBirth) },
                { label: "Sign-in email", value: doctor.email },
                { label: "Monthly salary", value: `${doctor.salary} EGP` },
              ]}
            />
            <p className="mt-auto border-t-2 border-field-line pt-4 text-base text-muted">
              These are hospital records: ask the admin to change them.
            </p>
          </Board>
          <OwnProfileForm doctor={{ fullName: doctor.fullName, phone: doctor.phone, bio: doctor.bio, photoUrl: doctor.photoUrl }} />
        </FormColumns>
      </div>
      <DoctorSchedulePanels owner="me" editingId={parseId(hours)} pageHref={PAGE_HREF} />
      {message && <StatusToast dismissHref={PAGE_HREF}>{message}</StatusToast>}
    </>
  );
}
