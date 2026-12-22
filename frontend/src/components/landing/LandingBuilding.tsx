import { Chair } from "@/components/illustrations/Chair";
import { Person } from "@/components/illustrations/Person";
import { KIDNEY_MARK_PATH } from "@/components/ui/KidneyMark";
import { cn } from "@/lib/cn";

const floors = [
  {
    name: "Frontend",
    tools: "Next.js, React, Tailwind CSS",
    note: "The floor staff see: every screen in HIS.",
    className: "bg-sky text-navy",
    drawing: (
      <>
        <rect x={80} y={96} width={140} height={74} fill="var(--color-wood)" />
        <rect x={74} y={90} width={152} height={9} fill="var(--color-wood-dark)" />
        <g transform="translate(150 170) scale(.95)">
          <Person figure={{ look: "bob", skin: 3, cloth: 3, trousers: 1 }} pose="stand" coat />
        </g>
        {[270, 360, 450].map((x, index) => (
          <g key={x} transform={`translate(${x} 170) scale(.95)`}>
            <Chair />
            <Person figure={{ look: (["long", "beard", "hijab"] as const)[index], skin: ((index % 4) + 1) as 1, cloth: ((index * 2) % 6 + 1) as 1, trousers: 1 }} />
          </g>
        ))}
      </>
    ),
  },
  {
    name: "Backend",
    tools: "Python, FastAPI, SQLAlchemy",
    note: "The back office: checks every rule again before anything is filed.",
    className: "bg-desk-light text-navy",
    drawing: (
      <>
        <rect x={170} y={104} width={190} height={66} fill="var(--color-wood)" />
        <rect x={162} y={97} width={206} height={9} fill="var(--color-wood-dark)" />
        {[0, 1, 2].map((index) => (
          <g key={index}>
            <rect x={186 + index * 56} y={72 - index * 5} width={44} height={25 + index * 5} fill="var(--color-white)" stroke="var(--color-navy)" strokeWidth={2} />
            <path d={`M${192 + index * 56} 84h32M${192 + index * 56} 90h22`} stroke="var(--color-door)" strokeWidth={2.5} />
          </g>
        ))}
        <g transform="translate(120 170) scale(.95)">
          <Person figure={{ look: "beard", skin: 2, cloth: 3, trousers: 2 }} pose="stand" />
        </g>
        <g transform="translate(410 170) scale(.95)">
          <Person figure={{ look: "short", skin: 4, cloth: 1, trousers: 1 }} pose="stand" />
        </g>
      </>
    ),
  },
  {
    name: "Database",
    tools: "PostgreSQL, Alembic migrations",
    note: "The records room: every patient, filed by ID.",
    className: "bg-brick-deep text-white",
    drawing: Array.from({ length: 36 }, (_, index) => (
      <g key={index} transform={`translate(${64 + (index % 12) * 37} ${20 + Math.floor(index / 12) * 50})`}>
        <rect width={33} height={44} fill={index % 7 === 3 ? "var(--color-sun)" : "var(--color-floor-light)"} />
        <rect x={8} y={9} width={17} height={9} fill="var(--color-white)" />
        <circle cx={16.5} cy={30} r={3} fill="var(--color-navy)" />
      </g>
    )),
  },
];

// "One building, three floors": the three parts of HIS drawn as the floors of the department.
export function LandingBuilding() {
  return (
    <section id="building" aria-labelledby="building-title" className="scroll-mt-4 bg-wall px-[5%] pt-24 text-ink">
      <h2 id="building-title" className="text-center font-display text-[clamp(2.6rem,5.2vw,5rem)] leading-[1.02] font-bold">
        One building, three floors
      </h2>
      <div className="mx-auto mt-10 max-w-300">
        <svg viewBox="0 0 1200 120" aria-hidden="true" className="block w-full">
          <path
            d="M0 120V84h70V58h36V84h110V58h36V84h110V58h36V84h404V58h36V84h110V58h36V84h110V58h36V84h70v36z"
            fill="var(--color-brick)"
          />
          <path transform="translate(554 4) scale(1.23)" fill="var(--color-white)" fillRule="evenodd" d={KIDNEY_MARK_PATH} />
        </svg>
        {floors.map((floor, index) => (
          <div
            key={floor.name}
            className={cn(
              "grid min-h-53 items-end border-x-[18px] border-brick md:grid-cols-[5fr_7fr]",
              index < floors.length - 1 && "border-b-[14px]",
              floor.className,
            )}
          >
            <div className="self-center px-8 py-6">
              <h3 className="font-display text-4xl font-bold">{floor.name}</h3>
              <p className="mt-1 font-semibold">{floor.tools}</p>
              <p className="mt-1 max-w-md">{floor.note}</p>
            </div>
            <svg viewBox="0 0 560 170" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" className="block w-full">
              {floor.drawing}
            </svg>
          </div>
        ))}
      </div>
    </section>
  );
}
