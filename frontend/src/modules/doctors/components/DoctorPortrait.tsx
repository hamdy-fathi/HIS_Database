import { Doors } from "@/components/illustrations/Doors";
import { Person } from "@/components/illustrations/Person";
import { formatDoctorName, type Doctor } from "@/modules/doctors/types";

type DoctorPortraitProps = {
  doctor: Pick<Doctor, "fullName" | "photoUrl">;
  className?: string; // the size, e.g. "w-full max-w-64"
};

// A doctor in their own doorway: their photo, or until there is one the drawing kit's dashed outline
// of someone not described yet. The API's public profile says nothing about how a doctor looks.
export function DoctorPortrait({ doctor, className }: DoctorPortraitProps) {
  const name = formatDoctorName(doctor);
  return (
    <svg
      viewBox="0 0 260 330"
      role="img"
      aria-label={doctor.photoUrl ? `Photo of ${name}` : `Drawing of a doctor, no photo of ${name}`}
      className={className}
    >
      <rect y={318} width={260} height={12} fill="var(--color-navy)" opacity={0.2} />
      <Doors x={130} floor={320} width={190} height={300} open>
        {doctor.photoUrl ? (
          <image href={doctor.photoUrl} x={-95} y={-300} width={190} height={300} preserveAspectRatio="xMidYMid slice" />
        ) : (
          <g transform="translate(0 -6) scale(1.45)">
            <Person figure={null} pose="stand" />
          </g>
        )}
      </Doors>
    </svg>
  );
}
