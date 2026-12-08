import { cn } from "@/lib/cn";
import { getInitials } from "@/lib/initials";

const sizeClasses = {
  small: "size-8.5 rounded-[10px] text-xs", // the landing page's list preview
  thumbnail: "size-10 rounded-xl text-[13px]", // table rows
  compact: "size-12 rounded-xl text-base",
  medium: "size-16 rounded-[14px] text-xl",
  feature: "size-22 rounded-[22px] text-[28px]",
  large: "size-28 rounded-[18px] text-[32px]",
};

// Six tints, so neighbouring patients without photos are easy to tell apart.
const tintClasses = [
  "bg-tint-1 text-tint-1-ink",
  "bg-tint-2 text-tint-2-ink",
  "bg-tint-3 text-tint-3-ink",
  "bg-tint-4 text-tint-4-ink",
  "bg-tint-5 text-tint-5-ink",
  "bg-tint-6 text-tint-6-ink",
];

// The same name always gets the same tint, on every screen.
function getTint(fullName: string): string {
  let sum = 0;
  for (const character of fullName) sum += character.charCodeAt(0);
  return tintClasses[sum % tintClasses.length];
}

type PatientPhotoProps = {
  photoUrl: string | null;
  patientName: string;
  size?: keyof typeof sizeClasses;
  className?: string; // extras such as a border or shadow; the size comes from `size`
};

export function PatientPhoto({ photoUrl, patientName, size = "thumbnail", className }: PatientPhotoProps) {
  if (!photoUrl) {
    // Initials on a tint, so a missing photo still looks deliberate.
    return (
      <span
        role="img"
        aria-label={`No photo of ${patientName}`}
        className={cn(
          "flex shrink-0 items-center justify-center font-extrabold font-stretch-expanded",
          getTint(patientName),
          sizeClasses[size],
          className,
        )}
      >
        {getInitials(patientName) || "?"}
      </span>
    );
  }

  return (
    // Plain <img>: the photo is a backend URL, so next/image adds nothing.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photoUrl}
      alt={`Photo of ${patientName}`}
      className={cn("shrink-0 object-cover ring-1 ring-line", sizeClasses[size], className)}
    />
  );
}
