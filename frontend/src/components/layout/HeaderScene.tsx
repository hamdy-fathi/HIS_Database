"use client"; // reads the current URL

import { usePathname } from "next/navigation";

type HeaderSceneProps = {
  children: React.ReactNode; // the @scene slot
};

const PATHS_WITH_A_ROOM = ["/patients", "/dialysis"]; // one page each in app/(main)/@scene

// Shows the room only on the pages that have one. A slot keeps its last page when you move to a page
// it has no match for, so without this the waiting room would stay in the header everywhere.
export function HeaderScene({ children }: HeaderSceneProps) {
  return PATHS_WITH_A_ROOM.includes(usePathname()) ? children : null;
}
