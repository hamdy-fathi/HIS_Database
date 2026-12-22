import { io } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { Carousel } from "@/components/ui/Carousel";
import { getDoctors } from "@/modules/doctors/api";
import { DoctorPortrait } from "@/modules/doctors/components/DoctorPortrait";
import { formatDoctorName, type Doctor } from "@/modules/doctors/types";

// The landing page has no error screen: a down API leaves a sentence here instead of breaking the page.
async function readDoctorsForVisitors(): Promise<Doctor[] | null> {
  try {
    return await getDoctors();
  } catch (error) {
    unstable_rethrow(error); // Next.js's own signals must still go through
    console.error("Landing page: the doctors could not be read.", error);
    return null;
  }
}

// The home page's doctors, each in their doorway: only what any visitor may know about them. A row
// that scrolls sideways, so the section keeps its height however many doctors there are.
// The list can change at any time, so it is read per request: render it inside a <Suspense> boundary.
export async function DoctorDoorways() {
  await io();
  const doctors = await readDoctorsForVisitors();

  if (!doctors || doctors.length === 0) {
    return (
      <p className="mx-auto max-w-[45ch] text-center text-xl">
        {doctors ? "The doctors' profiles will be here soon." : "The doctors can't be shown just now. Please look again later."}
      </p>
    );
  }

  // Name, specialty and bio are centred under the doorway, as on the doctors' list inside the app.
  return (
    <Carousel label="Doctors">
      {doctors.map((doctor) => (
        <li
          key={doctor.id}
          className="flex w-[76%] shrink-0 snap-start flex-col items-center gap-3 text-center sm:w-[44%] md:w-[30%] lg:w-[calc((100%-6rem)/4)] xl:w-[calc((100%-8rem)/5)]"
        >
          <DoctorPortrait doctor={doctor} className="w-[76%] max-w-56" />
          <div className="w-full leading-snug">
            <h3 className="font-display text-2xl leading-tight font-bold text-balance wrap-anywhere">{formatDoctorName(doctor)}</h3>
            <p className="mt-1 font-semibold text-balance wrap-anywhere">{doctor.specialty}</p>
            {doctor.bio && <p className="mt-1.5 line-clamp-6 text-pretty wrap-anywhere">{doctor.bio}</p>}
          </div>
        </li>
      ))}
    </Carousel>
  );
}
