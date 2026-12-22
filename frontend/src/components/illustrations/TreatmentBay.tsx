import { Person, type PersonFigure } from "@/components/illustrations/Person";

type TreatmentBayProps = {
  figure: PersonFigure | null; // who is in the chair, or nobody
};

// A dialysis chair and the machine beside it, standing on y = 0. The lines run between them only
// while someone is in the chair.
export function TreatmentBay({ figure }: TreatmentBayProps) {
  return (
    <g>
      <path d="M-150-96h270c24 0 40 14 40 34v26h-310z" fill="var(--color-door)" />
      <path d="M-176-250c0-20 14-30 32-30s34 12 40 32l36 152h-108z" fill="var(--color-door-shade)" />
      <path d="M-130-36V0M130-36V0" stroke="var(--color-navy)" strokeWidth={10} />
      {figure && (
        <>
          <g transform="translate(-92 -92) scale(2)">
            <Person figure={figure} />
          </g>
          <path d="M-134-112c60-26 180-30 262-16 14 4 22 14 22 30v36h-290z" fill="var(--color-white)" />
          <path d="M-134-86h286M-134-68h286" stroke="var(--color-brick)" strokeWidth={7} />
        </>
      )}
      <g transform="translate(210 0)">
        <rect x={-44} y={-262} width={88} height={250} rx={10} fill="var(--color-white)" />
        <rect x={-32} y={-248} width={64} height={44} rx={4} fill="var(--color-navy)" />
        <path d={figure ? "M-24-224h12l6-12 8 22 6-10h16" : "M-24-226h48"} stroke="var(--color-sun)" strokeWidth={4} fill="none" />
        <circle cx={-14} cy={-168} r={15} fill="var(--color-brick)" />
        <circle cx={18} cy={-168} r={15} fill="var(--color-door)" />
        <rect x={-18} y={-138} width={36} height={78} rx={18} fill="var(--color-sky)" stroke="var(--color-navy)" strokeWidth={4} />
        {figure && (
          <path d="M-14-153c-10 40-60 60-120 52M18-153c0 60-70 74-138 58" stroke="var(--color-brick)" strokeWidth={4} fill="none" />
        )}
        <path d="M-40-12h80V0h-80z" fill="var(--color-navy)" />
      </g>
    </g>
  );
}
