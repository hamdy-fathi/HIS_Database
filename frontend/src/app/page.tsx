import { Suspense } from "react";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LandingHero } from "@/components/landing/LandingHero";
import { LandingSignIn } from "@/components/landing/LandingSignIn";
import { LandingStack } from "@/components/landing/LandingStack";
import { LandingStats } from "@/components/landing/LandingStats";
import { LandingSteps } from "@/components/landing/LandingSteps";
import { LandingTeam } from "@/components/landing/LandingTeam";
import { LoginForm } from "@/modules/auth/components/LoginForm";
import { SignInPanel } from "@/modules/auth/components/SignInPanel";
import { PATIENTS_PER_PAGE } from "@/modules/patients/api";
import { DeletePreview } from "@/modules/patients/components/DeletePreview";
import { PatientRecordCard } from "@/modules/patients/components/PatientRecordCard";
import { PatientsPreview } from "@/modules/patients/components/PatientsPreview";
import { RegisterPreview } from "@/modules/patients/components/RegisterPreview";
import { FULL_SAMPLE_PATIENT } from "@/modules/patients/sample-patient";
import { MAX_PHOTO_BYTES } from "@/modules/patients/validation";

const photoLimit = `${MAX_PHOTO_BYTES / (1024 * 1024)} MB`;

// The front page: what this system is, how it works, who built it, and the sign-in form.
export default function HomePage() {
  return (
    <div className="flex min-h-full flex-col bg-ground">
      <LandingHero preview={<PatientsPreview />} />

      <main className="mx-auto flex w-full max-w-295 flex-1 flex-col gap-30 px-4 pb-24 sm:px-10">
        <LandingStats
          stats={[
            { value: String(PATIENTS_PER_PAGE), label: "Patients on each page of the list" },
            { value: "14", label: "Digits checked on every national ID" },
            { value: photoLimit, label: "Largest photo staff can upload" },
            { value: "2", label: "Colour modes, light and dark" },
          ]}
        />
        <LandingSteps
          steps={[
            {
              title: "Register",
              description: "Add someone in one form. HIS issues the patient ID when you save.",
              points: [
                "The national ID is checked: exactly 14 digits",
                "The date of birth is read back in words, so a swapped day and month is caught",
                `A photo of up to ${photoLimit}, so staff can recognise the patient`,
              ],
              picture: <RegisterPreview />,
            },
            {
              title: "Check",
              description:
                "Each record opens with the photo and ID, so you can check you have the right patient before you change anything.",
              points: [
                `Newest patients first, ${PATIENTS_PER_PAGE} to a page`,
                "Every row shows the ID, date of birth and age",
                "Sex, blood type and emergency phone on the record",
              ],
              picture: <PatientRecordCard patient={FULL_SAMPLE_PATIENT} />,
            },
            {
              title: "Update",
              description: "Open a patient to edit their details or replace the photo. Delete always asks first.",
              points: [
                "Save changes from a bar that stays in reach",
                "Delete shows the record once more before it goes",
                "Every change is confirmed where you land",
              ],
              picture: <DeletePreview />,
            },
          ]}
        />
        <LandingStack />
        <LandingTeam />
        <LandingSignIn
          signInPanel={
            // Until the session is checked, show the form; signed-in staff then get a link instead.
            <Suspense fallback={<LoginForm />}>
              <SignInPanel />
            </Suspense>
          }
        />
      </main>

      <LandingFooter />
    </div>
  );
}
