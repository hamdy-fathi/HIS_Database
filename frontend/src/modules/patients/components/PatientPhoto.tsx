import { cn } from "@/lib/cn";

const sizeClasses = {
  thumbnail: "size-8 text-xs",
  medium: "size-16 text-lg",
  large: "size-28 text-3xl",
};

type PatientPhotoProps = {
  photoUrl: string | null;
  patientName: string;
  size?: keyof typeof sizeClasses;
};

// "Mariam Nabil" → "MN"
function getInitials(fullName: string): string {
  return fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export function PatientPhoto({ photoUrl, patientName, size = "thumbnail" }: PatientPhotoProps) {
  if (!photoUrl) {
    // Initials on a blue tint, so a missing photo still looks deliberate.
    return (
      <span
        role="img"
        aria-label={`No photo of ${patientName}`}
        className={cn(
          "flex shrink-0 items-center justify-center rounded-lg bg-primary-100 font-bold text-primary-700 font-stretch-semi-expanded",
          sizeClasses[size],
        )}
      >
        {getInitials(patientName) || "?"}
      </span>
    );
  }

  return (
    // Plain <img>: the photo is a data URL now and a backend URL later, so next/image adds nothing.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photoUrl}
      alt={`Photo of ${patientName}`}
      className={cn("shrink-0 rounded-lg object-cover ring-1 ring-slate-900/10", sizeClasses[size])}
    />
  );
}
