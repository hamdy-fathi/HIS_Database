import { Chair } from "@/components/illustrations/Chair";
import { Desk } from "@/components/illustrations/Desk";
import { Person } from "@/components/illustrations/Person";
import { RoomWalls } from "@/components/illustrations/RoomWalls";
import { getPersonFigure } from "@/lib/person-figure";
import { RecordBoard } from "@/modules/patients/components/RecordBoard";
import type { PatientInput } from "@/modules/patients/types";

type ReceptionDeskProps = {
  draft: PatientInput;
  photoUrl: string | null;
  patientId?: number;
  isSaving: boolean;
};

const RECEPTIONIST = { look: "long", skin: 3, cloth: 3, trousers: 1 } as const;

// The register and edit screens' side: the reception desk, with the record board on the wall. It is
// as tall as the form beside it, so neither column ends early.
// Scaled to fit (meet), so both people stay whole however tall it gets: the wall goes on past the drawing.
// The patient waits by the desk as a dashed outline until their sex is chosen, then as themselves.
export function ReceptionDesk({ draft, photoUrl, patientId, isSaving }: ReceptionDeskProps) {
  const figure = draft.sex ? getPersonFigure({ id: patientId ?? 1, sex: draft.sex }) : null;

  return (
    <aside
      aria-label="The record as it will be saved"
      className="relative min-h-[620px] overflow-hidden bg-desk"
    >
      <svg viewBox="0 0 640 860" preserveAspectRatio="xMidYMax meet" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
        <RoomWalls width={2400} x={-900} dadoTop={560} floorTop={790} height={860} wall="var(--color-desk)" />
        <g transform="translate(150 756) scale(2.05)">
          <Person figure={RECEPTIONIST} pose="stand" coat />
        </g>
        <Desk x={150} y={790} scale={0.86} />
        <g transform="translate(500 790) scale(1.95)">
          <Chair />
        </g>
        <g transform="translate(500 796) scale(2.05)" className="transition-opacity duration-300">
          <Person key={figure?.look ?? "blank"} figure={figure} pose="stand" className="animate-fade" />
        </g>
      </svg>
      <div className="relative px-[7%] pt-10">
        <RecordBoard draft={draft} photoUrl={photoUrl} patientId={patientId} isSaving={isSaving} />
      </div>
    </aside>
  );
}
