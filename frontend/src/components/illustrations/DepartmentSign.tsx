import { KIDNEY_MARK_PATH } from "@/components/ui/KidneyMark";

type DepartmentSignProps = {
  x: number; // centre
  y: number; // centre
  english: string;
  arabic: string;
};

// The navy enamel sign over the department's door: the HIS mark, the name in English and in Arabic.
export function DepartmentSign({ x, y, english, arabic }: DepartmentSignProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-240} y={-34} width={480} height={68} rx={5} fill="var(--color-navy)" />
      <rect x={-234} y={-28} width={468} height={56} rx={3} fill="none" stroke="var(--color-white)" strokeWidth={2} />
      <path transform="translate(-200 0) scale(.8) translate(-38 -32)" fill="var(--color-white)" fillRule="evenodd" d={KIDNEY_MARK_PATH} />
      <text x={-168} y={9} className="font-display text-[27px] font-semibold" fill="var(--color-white)">
        {english}
      </text>
      <text x={214} y={9} direction="rtl" className="font-display text-[27px] font-semibold" fill="var(--color-white)">
        {arabic}
      </text>
    </g>
  );
}
