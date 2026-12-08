import { Suspense } from "react";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LandingHero } from "@/components/landing/LandingHero";
import { LoginForm } from "@/modules/auth/components/LoginForm";
import { SignInPanel } from "@/modules/auth/components/SignInPanel";
import { PatientPlate } from "@/modules/patients/components/PatientPlate";
import { SAMPLE_PATIENT } from "@/modules/patients/sample-patient";

// The front page: what this system is, a sample record, and the sign-in form.
export default function HomePage() {
  return (
    <div className="min-h-full bg-white">
      <LandingHero
        plate={<PatientPlate patient={SAMPLE_PATIENT} label="Sample record" showBand={false} />}
        signInPanel={
          // Until the session is checked, show the form; signed-in staff then get a link instead.
          <Suspense fallback={<LoginForm />}>
            <SignInPanel />
          </Suspense>
        }
      />
      <LandingFooter />
    </div>
  );
}
