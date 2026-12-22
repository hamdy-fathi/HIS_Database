import { ArchWindow } from "@/components/illustrations/ArchWindow";
import { Chair } from "@/components/illustrations/Chair";
import { Person, type PersonFigure } from "@/components/illustrations/Person";

type WaitingRoomSceneProps = {
  seats: { id: number; firstName: string; figure: PersonFigure }[]; // sample people, five at most
};

// The third room: the waiting room, which is what the patient list looks like. Each person has a
// plate with their number and first name above their chair.
export function WaitingRoomScene({ seats }: WaitingRoomSceneProps) {
  return (
    <>
      <ArchWindow x={1220} y={110} width={130} height={210} />
      {seats.slice(0, 5).map((seat, index) => (
        <g key={seat.id} transform={`translate(${560 + index * 184} 730) scale(2.05)`}>
          <Chair />
          <Person figure={seat.figure} />
          <g transform="translate(0 -176)">
            <rect x={-37} y={-17} width={74} height={36} rx={3} fill="var(--color-white)" stroke="var(--color-navy)" strokeWidth={1.5} />
            <text y={-2} textAnchor="middle" className="font-display text-[15px] font-bold" fill="var(--color-navy)">
              {seat.id}
            </text>
            <text y={13} textAnchor="middle" className="font-display text-[13px] font-medium" fill="var(--color-navy)">
              {seat.firstName}
            </text>
          </g>
        </g>
      ))}
    </>
  );
}
