import { cn } from "@/lib/cn";

// One small icon set for the whole app, drawn on a 24px grid with the same 1.75 stroke,
// so every icon matches. Add a new icon here instead of pasting SVGs into components.
const iconPaths = {
  alert: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.5v.01" />
    </>
  ),
  arrowLeft: <path d="M19 12H5M11 18l-6-6 6-6" />,
  camera: (
    <>
      <path d="M4 8a2 2 0 0 1 2-2h1.5l1.5-2h6l1.5 2H18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z" />
      <circle cx="12" cy="12.5" r="3.5" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  chevronLeft: <path d="M15 18l-6-6 6-6" />,
  chevronRight: <path d="M9 18l6-6-6-6" />,
  dots: (
    <>
      <circle cx="5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 16.5v.01" />
    </>
  ),
  idCard: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="11" r="2" />
      <path d="M6.5 16a2.5 2.5 0 0 1 5 0M14 10h4M14 14h3" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  logOut: <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3" />,
  pencil: <path d="M16.86 3.49a2.1 2.1 0 0 1 2.97 2.97L8.5 17.79 4 19l1.21-4.5L16.86 3.49ZM15 5.4l3.6 3.6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.9-3.9" />
    </>
  ),
  trash: <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />,
  userPlus: (
    <>
      <circle cx="10" cy="8" r="3.5" />
      <path d="M4 20v-1.5A3.5 3.5 0 0 1 7.5 15h5a3.5 3.5 0 0 1 3.5 3.5V20M19 8v6M16 11h6" />
    </>
  ),
  users: (
    <>
      <circle cx="10" cy="8" r="3.5" />
      <path d="M3.5 20v-1.5A3.5 3.5 0 0 1 7 15h6a3.5 3.5 0 0 1 3.5 3.5V20M16 4.6a3.5 3.5 0 0 1 0 6.8M20.5 20v-1.5a3.5 3.5 0 0 0-2.5-3.35" />
    </>
  ),
  x: <path d="M6 6l12 12M18 6L6 18" />,
};

export type IconName = keyof typeof iconPaths;

type IconProps = {
  name: IconName;
  className?: string; // size and colour, e.g. "size-5 text-primary-600"
};

// Decorative by default: the text next to the icon says what it means.
export function Icon({ name, className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("size-5 shrink-0", className)}
    >
      {iconPaths[name]}
    </svg>
  );
}
