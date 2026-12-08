import { Toast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { formatDate } from "@/modules/patients/format";
import { PatientPhoto } from "@/modules/patients/components/PatientPhoto";
import { FULL_SAMPLE_PATIENT, NEWEST_SAMPLE_PATIENT, SAMPLE_PATIENTS } from "@/modules/patients/sample-patient";

// The landing page's hero picture: the patient list with sample patients, the newest row just
// registered, and a patient ID tag. It is an illustration, so it is one image to screen readers.
export function PatientsPreview() {
  return (
    <div
      role="img"
      aria-label="Example of the patient list: the newest patient has just been registered"
      className="relative pt-15 pb-16"
    >
      <div aria-hidden="true">
        <div className="relative z-10 ml-auto max-w-125 animate-rise overflow-hidden rounded-[20px] border border-line bg-surface text-ink shadow-raised [animation-delay:150ms]">
          <div className="flex items-baseline justify-between gap-3 px-4.5 py-4">
            <span className="text-lg font-extrabold uppercase font-stretch-expanded">Patients</span>
            <span className="text-[13px] text-muted">Newest first</span>
          </div>
          {SAMPLE_PATIENTS.map((patient, index) => (
            <div
              key={patient.id}
              style={{ animationDelay: `${350 + index * 60}ms` }}
              className={cn(
                "flex animate-rise items-center gap-3 border-t border-line-2 px-4.5 py-2.75",
                patient.id === NEWEST_SAMPLE_PATIENT.id && "bg-primary-soft",
              )}
            >
              <PatientPhoto photoUrl={null} patientName={patient.fullName} size="small" />
              <span className="min-w-0 flex-1 truncate text-sm font-bold">{patient.fullName}</span>
              <span className="text-[13px] font-extrabold text-ink-2 font-stretch-expanded">{patient.id}</span>
              <span className="hidden w-28 text-right text-[13px] whitespace-nowrap text-ink-2 sm:block">
                {formatDate(patient.dateOfBirth)}
              </span>
            </div>
          ))}
        </div>

        <Toast className="absolute top-0 left-0 z-20 [animation-delay:1.1s]">
          Registered {NEWEST_SAMPLE_PATIENT.fullName} with ID {NEWEST_SAMPLE_PATIENT.id}.
        </Toast>

        <div className="absolute right-0 bottom-0 z-20 flex animate-rise items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-ink shadow-raised [animation-delay:550ms] sm:-right-3">
          <PatientPhoto photoUrl={null} patientName={FULL_SAMPLE_PATIENT.fullName} />
          <span className="flex flex-col gap-0.5">
            <span className="text-xs text-muted">Patient ID</span>
            <span className="text-xl font-extrabold font-stretch-expanded">{FULL_SAMPLE_PATIENT.id}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
