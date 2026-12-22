import { ArchWindow } from "@/components/illustrations/ArchWindow";
import { Desk } from "@/components/illustrations/Desk";
import { Person } from "@/components/illustrations/Person";

// The second room: the reception desk, where patients are registered.
export function ReceptionScene() {
  return (
    <>
      <ArchWindow x={610} y={130} width={150} height={230} />
      <g transform="translate(880 690) scale(2.3)">
        <Person figure={{ look: "bob", skin: 3, cloth: 3, trousers: 1 }} pose="stand" coat />
      </g>
      <Desk x={900} y={730} />
      <g transform="translate(1235 730) scale(2.15)">
        <Person figure={{ look: "short", skin: 2, cloth: 4, trousers: 1 }} pose="stand" />
      </g>
      {/* The wall clock */}
      <g transform="translate(1130 190)">
        <rect x={-90} y={-66} width={180} height={132} fill="var(--color-white)" stroke="var(--color-navy)" strokeWidth={6} />
        <circle r={44} fill="none" stroke="var(--color-navy)" strokeWidth={5} />
        <path d="M0-28V0l20 12" stroke="var(--color-brick)" strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
    </>
  );
}
