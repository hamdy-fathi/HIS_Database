import Link from "next/link";
import { Suspense } from "react";
import { EntranceScene } from "@/components/landing/EntranceScene";
import { LandingBuilding } from "@/components/landing/LandingBuilding";
import { LandingContact } from "@/components/landing/LandingContact";
import { LandingDoctors } from "@/components/landing/LandingDoctors";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingNight } from "@/components/landing/LandingNight";
import { LandingRecord } from "@/components/landing/LandingRecord";
import { LandingServices } from "@/components/landing/LandingServices";
import { LandingTeam } from "@/components/landing/LandingTeam";
import { LandingTour } from "@/components/landing/LandingTour";
import { ReceptionScene } from "@/components/landing/ReceptionScene";
import { TourRoom } from "@/components/landing/TourRoom";
import { TreatmentScene } from "@/components/landing/TreatmentScene";
import { WaitingRoomScene } from "@/components/landing/WaitingRoomScene";
import { getButtonClasses } from "@/components/ui/Button";
import { DEPARTMENT_NAME, HOSPITAL_NAME } from "@/config/app";
import { cn } from "@/lib/cn";
import { SignInLink } from "@/modules/auth/components/SignInLink";
import { isAvailable } from "@/modules/auth/permissions";
import { DoctorDoorways } from "@/modules/doctors/components/DoctorDoorways";
import { ContactForm } from "@/modules/contact-inquiries/components/ContactForm";
import { RecordChart } from "@/modules/patients/components/RecordChart";
import { SAMPLE_RECORDS, SAMPLE_SEATS } from "@/modules/patients/sample-patient";

const signInLink = (
  <Link href="/login" className={getButtonClasses({ size: "large" })}>
    Sign in
  </Link>
);

// The public front page: a walk through the department, what it does and who works there; then how
// HIS keeps records, how it is built and who built it; and last, how to reach the department.
// Registration, doctors and the contact form each show only where this server has their data.
// Visitors see all of it without signing in.
export default function HomePage() {
  const canRegister = isAvailable("viewOwnRecord");
  const hasDoctors = isAvailable("viewDoctors");
  const canWrite = isAvailable("handleInquiries");

  const sections = [
    { label: "Services", href: "#services" },
    ...(hasDoctors ? [{ label: "Doctors", href: "#doctors" }] : []),
    { label: "Team", href: "#team" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <div className="relative">
      <LandingHeader sections={sections} canRegister={canRegister} />
      <main>
        <LandingTour>
          <TourRoom wall="var(--color-wall)" focus={985} title="Kidney care, all on one floor" titleAs="h1" scene={<EntranceScene />}>
            <p>
              The {DEPARTMENT_NAME} at {HOSPITAL_NAME}: clinic visits, dialysis and operations. Come in and look
              around before your first visit.
            </p>
            <div className="flex flex-wrap gap-3">
              {canRegister && (
                <Link href="/register" className={getButtonClasses({ size: "large" })}>
                  Register as a patient
                </Link>
              )}
              {/* On phones there is room for one button above the door; Contact is in the menu. */}
              <a
                href="#contact"
                className={cn(getButtonClasses({ variant: canRegister ? "quiet" : "primary", size: "large" }), canRegister && "bg-paper max-sm:hidden")}
              >
                Contact reception
              </a>
            </div>
          </TourRoom>
          <TourRoom wall="var(--color-desk)" focus={1000} title="Start at the desk" scene={<ReceptionScene />}>
            <p>
              Bring your national ID card. Reception opens your record, adds a photo if you like, and gives you a
              patient ID. You only do this once.
            </p>
          </TourRoom>
          <TourRoom wall="var(--color-room-green)" focus={1010} title="Take a seat" wideText scene={<WaitingRoomScene seats={SAMPLE_SEATS} />}>
            <p>
              Your number and your name stay with you. This is what our staff see on their screens too: everyone in
              their chair, so nobody is mixed up. These patients are samples.
            </p>
          </TourRoom>
          <TourRoom wall="var(--color-room-peach)" focus={930} title="Your chair, your days" scene={<TreatmentScene />}>
            <p>
              Dialysis patients come on the same days every week. A nurse writes down your weight and blood pressure
              before and after, and your doctor reads them.
            </p>
          </TourRoom>
        </LandingTour>
        <LandingServices />
        {hasDoctors && (
          <LandingDoctors>
            <Suspense fallback={<div className="min-h-120" />}>
              <DoctorDoorways />
            </Suspense>
          </LandingDoctors>
        )}
        <LandingRecord chart={<RecordChart patients={SAMPLE_RECORDS} />} />
        <LandingBuilding />
        <LandingTeam />
        <LandingContact form={canWrite && <ContactForm />} />
        <LandingNight
          signIn={
            // Until the session is checked, show the sign-in link; people already signed in then get a way back in.
            <Suspense fallback={signInLink}>
              <SignInLink />
            </Suspense>
          }
        />
      </main>
      <LandingFooter />
    </div>
  );
}
