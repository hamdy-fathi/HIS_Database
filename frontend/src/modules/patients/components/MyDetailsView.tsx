import { Board } from "@/components/ui/Board";
import { DetailList } from "@/components/ui/DetailList";
import { FormColumns } from "@/components/ui/FormColumns";
import { PageHeader } from "@/components/ui/PageHeader";
import { contactDetails } from "@/config/contact";
import { formatDate } from "@/lib/dates";
import { getMyRecord } from "@/modules/patients/api";
import { OwnDetailsForm } from "@/modules/patients/components/OwnDetailsForm";

// The signed-in patient's own details: the hospital records reception keeps, and what they may
// change themselves.
export async function MyDetailsView() {
  const patient = await getMyRecord();

  return (
    <>
      <PageHeader backLink={{ href: "/my-record", label: "Back to my record" }} title="My details" />
      <div className="animate-rise">
        <FormColumns>
          <Board className="flex flex-col gap-6 sm:p-7">
            <p className="font-display text-3xl leading-tight font-bold wrap-anywhere">{patient.fullName}</p>
            <DetailList
              details={[
                { label: "Patient ID", value: String(patient.id) },
                { label: "National ID", value: patient.nationalId },
                { label: "Sex", value: patient.sex === "female" ? "Female" : "Male" },
                { label: "Date of birth", value: formatDate(patient.dateOfBirth) },
                { label: "Blood type", value: patient.bloodType },
              ]}
            />
            <p className="mt-auto border-t-2 border-field-line pt-4 text-base text-muted">
              These are hospital records. To correct one, call reception on{" "}
              <span className="font-semibold whitespace-nowrap text-ink">{contactDetails.phone}</span>.
            </p>
          </Board>
          <OwnDetailsForm patient={patient} />
        </FormColumns>
      </div>
    </>
  );
}
