import { ArchWindow } from "@/components/illustrations/ArchWindow";
import { Person } from "@/components/illustrations/Person";

// The fourth room: a treatment chair and its machine, with a nurse checking the record first.
export function TreatmentScene() {
  return (
    <>
      <ArchWindow x={1200} y={120} width={150} height={230} />
      {/* The reclining chair, with a patient under a blanket */}
      <g transform="translate(900 730)">
        <path d="M-150-96h270c24 0 40 14 40 34v26h-310z" fill="var(--color-door)" />
        <path d="M-176-250c0-20 14-30 32-30s34 12 40 32l36 152h-108z" fill="var(--color-door-shade)" />
        <path d="M-130-36V0M130-36V0" stroke="var(--color-navy)" strokeWidth={10} />
        <g transform="translate(-92 -92) scale(2)">
          <Person figure={{ look: "grey", skin: 2, cloth: 2, trousers: 2 }} />
        </g>
        <path d="M-134-112c60-26 180-30 262-16 14 4 22 14 22 30v36h-290z" fill="var(--color-white)" />
        <path d="M-134-86h286M-134-68h286" stroke="var(--color-brick)" strokeWidth={7} />
      </g>
      {/* The machine beside it */}
      <g transform="translate(1110 730)">
        <rect x={-44} y={-262} width={88} height={250} rx={10} fill="var(--color-white)" />
        <rect x={-32} y={-248} width={64} height={44} rx={4} fill="var(--color-navy)" />
        <path d="M-24-224h12l6-12 8 22 6-10h16" stroke="var(--color-sun)" strokeWidth={4} fill="none" />
        <circle cx={-14} cy={-168} r={15} fill="var(--color-brick)" />
        <circle cx={18} cy={-168} r={15} fill="var(--color-door)" />
        <rect x={-18} y={-138} width={36} height={78} rx={18} fill="var(--color-sky)" stroke="var(--color-navy)" strokeWidth={4} />
        <path d="M-14-153c-10 40-60 60-120 52M18-153c0 60-70 74-138 58" stroke="var(--color-brick)" strokeWidth={4} fill="none" />
        <path d="M-40-12h80V0h-80z" fill="var(--color-navy)" />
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
