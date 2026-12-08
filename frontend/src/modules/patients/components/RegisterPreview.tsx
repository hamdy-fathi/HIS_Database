import { Suspense } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Toast } from "@/components/ui/Toast";
import { formatDate } from "@/modules/patients/format";
import { PatientAge } from "@/modules/patients/components/PatientAge";
import { NEWEST_SAMPLE_PATIENT } from "@/modules/patients/sample-patient";

type PreviewFieldProps = {
  label: string;
  icon: IconName;
  note?: string;
  children: React.ReactNode;
};

function PreviewField({ label, icon, note, children }: PreviewFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="flex items-center text-[13px] font-semibold">
        {label}
        {note && (
          <span className="ml-auto rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-bold text-primary-text">{note}</span>
        )}
      </span>
      <span className="flex h-11 items-center gap-2.5 rounded-[10px] border border-input-border bg-input px-3.5 text-sm">
        <Icon name={icon} className="size-4 text-faint" />
        {children}
      </span>
    </div>
  );
}

// A filled-in register form and its confirmation, as a picture for the landing page.
export function RegisterPreview() {
  const patient = NEWEST_SAMPLE_PATIENT;

  return (
    <div role="img" aria-label={`Example: registering ${patient.fullName}`} className="relative">
      <div aria-hidden="true" className="flex flex-col gap-3.5 rounded-[20px] border border-line bg-surface p-5.5 text-ink shadow-raised">
        <div className="flex items-center justify-between gap-3">
          <span className="text-lg font-extrabold uppercase font-stretch-expanded">Register patient</span>
          <span className="rounded-lg bg-amber-soft px-2.5 py-0.5 text-xs font-bold text-amber-text">ID issued on save</span>
        </div>
        <PreviewField label="Full name" icon="user">
          {patient.fullName}
        </PreviewField>
        <PreviewField label="National ID" icon="idCard" note="14 digits">
          {patient.nationalId}
        </PreviewField>
        <PreviewField label="Date of birth" icon="calendar">
          {formatDate(patient.dateOfBirth)} ·{" "}
          <Suspense fallback="…">
            <PatientAge dateOfBirth={patient.dateOfBirth} />
          </Suspense>{" "}
          old
        </PreviewField>
        <span className="flex h-11 items-center gap-2 self-end rounded-xl bg-primary px-4.5 text-sm font-bold text-on-primary shadow-button">
          <Icon name="check" className="size-[17px]" />
          Save patient
        </span>
      </div>
      <Toast className="absolute -right-3.5 -bottom-5.5 [animation-delay:1.1s]">
        Registered {patient.fullName} with ID {patient.id}.
      </Toast>
    </div>
  );
}
