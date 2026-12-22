import Link from "next/link";
import { NumberPlate } from "@/components/ui/NumberPlate";
import { PersonPhoto } from "@/components/ui/PersonPhoto";
import { getPatientUrl } from "@/modules/patients/list-url";
import type { PatientSummary } from "@/modules/patients/types";

type PatientIdentityProps = {
  patient: PatientSummary & { photoUrl?: string | null }; // without a photo, the initials show
  isLinked?: boolean; // the name opens the patient's profile
  detail?: React.ReactNode; // one line under the name
};

// Who a visit, session or operation is for: photo, name and ID plate, the same everywhere,
// so staff can always check they have the right person.
export function PatientIdentity({ patient, isLinked = false, detail }: PatientIdentityProps) {
  return (
    <div className="flex min-w-0 items-center gap-4">
      <PersonPhoto photoUrl={patient.photoUrl ?? null} name={patient.fullName} size="medium" />
      <div className="flex min-w-0 flex-col items-start gap-1.5">
        {isLinked ? (
          <Link
            href={getPatientUrl(patient.id)}
            className="font-display text-2xl leading-tight font-bold text-ink underline decoration-field-line decoration-2 hover:decoration-ink"
          >
            {patient.fullName}
          </Link>
        ) : (
          <p className="font-display text-2xl leading-tight font-bold">{patient.fullName}</p>
        )}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <NumberPlate>{patient.id}</NumberPlate>
          {detail && <span className="text-muted">{detail}</span>}
        </div>
      </div>
    </div>
  );
}
