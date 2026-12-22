import Link from "next/link";
import { Suspense } from "react";
import { EntranceScene } from "@/components/landing/EntranceScene";
import { LandingBuilding } from "@/components/landing/LandingBuilding";
import { LandingContact } from "@/components/landing/LandingContact";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingNight } from "@/components/landing/LandingNight";
import { LandingRecord } from "@/components/landing/LandingRecord";
import { LandingTeam } from "@/components/landing/LandingTeam";
import { LandingTour } from "@/components/landing/LandingTour";
import { ReceptionScene } from "@/components/landing/ReceptionScene";
import { TourRoom } from "@/components/landing/TourRoom";
import { TreatmentScene } from "@/components/landing/TreatmentScene";
import { WaitingRoomScene } from "@/components/landing/WaitingRoomScene";
import { getButtonClasses } from "@/components/ui/Button";
import { SignInLink } from "@/modules/auth/components/SignInLink";
import { ContactForm } from "@/modules/contact-inquiries/components/ContactForm";
import { RecordChart } from "@/modules/patients/components/RecordChart";
import { SAMPLE_RECORDS, SAMPLE_SEATS } from "@/modules/patients/sample-patient";

const signInLink = (
  <Link href="/login" className={getButtonClasses({ size: "large" })}>
    Staff sign in
  </Link>
);

// The front page: a walk through the department, what a record is, how HIS is built, who built it,
// and a contact form for visitors.
export default function HomePage() {
  return (
    <div className="relative">
      <LandingHeader />
      <main>
        <LandingTour>
          <TourRoom wall="var(--color-wall)" focus={985} title="You already know your way around" titleAs="h1" scene={<EntranceScene />}>
            <p>
              HIS keeps patient records for the Renal Department. It works like the department does: come in, go to
              the desk, find the person you need.
            </p>
            {signInLink}
          </TourRoom>
          <TourRoom wall="var(--color-desk)" focus={1000} title="Register at the desk" scene={<ReceptionScene />}>
            <p>
              Name, national ID, date of birth, sex and a phone number. Add a photo if you have one. HIS checks for a
              duplicate and gives the patient an ID.
            </p>
          </TourRoom>
          <TourRoom wall="var(--color-room-green)" focus={1010} title="Find anyone by face" wideText scene={<WaitingRoomScene seats={SAMPLE_SEATS} />}>
            <p>
              The patient list is the waiting room. Everyone on the page has a chair, a number and a name, and the
              full table is right below. Sample patients.
            </p>
          </TourRoom>
          <TourRoom wall="var(--color-room-peach)" focus={1010} title="Check who is in the chair" scene={<TreatmentScene />}>
            <p>
              Photo, name, date of birth and ID sit side by side. Before anything is changed or deleted, HIS shows you
              the person first.
            </p>
          </TourRoom>
        </LandingTour>
        <LandingRecord chart={<RecordChart patients={SAMPLE_RECORDS} />} />
        <LandingBuilding />
        <LandingTeam />
        <LandingContact form={<ContactForm />} />
        <LandingNight
          signIn={
            // Until the session is checked, show the sign-in link; signed-in staff then get a way to the records.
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
