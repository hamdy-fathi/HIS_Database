import { cn } from "@/lib/cn";
import { getInitials } from "@/lib/initials";

const sizeClasses = {
  thumbnail: "h-13 w-11 text-base", // table rows
  medium: "h-24 w-20 text-2xl",
  large: "h-36 w-29 text-4xl", // the record board, the delete dialog
};

// Four wall colours, so neighbouring people without photos are easy to tell apart.
const tintClasses = ["bg-tint-1", "bg-tint-2", "bg-tint-3", "bg-tint-4"];

// The same name always gets the same tint, on every screen.
function getTint(fullName: string): string {
  let sum = 0;
  for (const character of fullName) sum += character.charCodeAt(0);
  return tintClasses[sum % tintClasses.length];
}

type PersonPhotoProps = {
  photoUrl: string | null;
  name: string;
  size?: keyof typeof sizeClasses;
  className?: string;
};

// Photos sit in an arch, like the department's doorways.
export function PersonPhoto({ photoUrl, name, size = "thumbnail", className }: PersonPhotoProps) {
  const shape = cn("shrink-0 overflow-hidden rounded-t-full rounded-b-[4px]", sizeClasses[size], className);

  if (!photoUrl) {
    // Initials on a wall colour, so a missing photo still looks deliberate.
    return (
      <span
        role="img"
        aria-label={`No photo of ${name}`}
        className={cn("flex items-center justify-center pt-[0.4em] font-display leading-none font-bold text-navy", getTint(name), shape)}
      >
        {getInitials(name) || "?"}
      </span>
    );
  }

  return (
    // Plain <img>: the photo is a backend URL, so next/image adds nothing.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={photoUrl} alt={`Photo of ${name}`} className={cn("object-cover", shape)} />
  );
}
