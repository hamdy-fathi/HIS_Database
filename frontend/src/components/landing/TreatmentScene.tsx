import { ArchWindow } from "@/components/illustrations/ArchWindow";
import { Person } from "@/components/illustrations/Person";
import { TreatmentBay } from "@/components/illustrations/TreatmentBay";

// The fourth room: a treatment chair and its machine, with a nurse checking the record first.
export function TreatmentScene() {
  return (
    <>
      <ArchWindow x={1200} y={120} width={150} height={230} />
      <g transform="translate(900 730)">
        <TreatmentBay figure={{ look: "grey", skin: 2, cloth: 2, trousers: 2 }} />
      </g>
      {/* The nurse, holding the record */}
      <g transform="translate(690 730) scale(2.25)">
        <Person figure={{ look: "long", skin: 3, cloth: 1, trousers: 1 }} pose="stand" coat />
        <g transform="translate(-22 -84)">
          <rect x={-17} y={-22} width={34} height={42} rx={3} fill="var(--color-navy)" />
          <rect x={-13} y={-18} width={26} height={34} fill="var(--color-white)" />
          <path d="M-9 4H9M-9 9H9" stroke="var(--color-door)" strokeWidth={2.5} />
          <path d="M-6-4a6 6.5 0 1 1 12 0z" fill="var(--color-sun)" />
        </g>
      </g>
    </>
  );
}
