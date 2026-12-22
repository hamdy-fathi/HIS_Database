import { io } from "next/cache";
import { TreatmentBay } from "@/components/illustrations/TreatmentBay";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { getHospitalDate } from "@/lib/dates";
import { getPersonFigure } from "@/lib/person-figure";
import { getDaySessions } from "@/modules/dialysis/api";

const BAY_WIDTH = 145;
const SCALE = 0.29;

// The dialysis page's strip of room in the header: a chair for each of today's first sessions, in the
// order they start, with the start time above. On the API every session uses the same machine, so
// the chairs are the day's queue, not stations. People are in their chairs until the session is
// recorded, then they have gone home, so an emptying room shows how far the day is. The table
// below says the same in words.
export async function TreatmentRoomView() {
  // The header draws this beside the page, not inside it, so it checks the role itself.
  if (!can(await getCurrentUser(), "viewDialysis")) return null;

  await io(); // "today" belongs to this request, not to a prerender
  const sessions = await getDaySessions(getHospitalDate(new Date()));
  const shown = sessions.slice(0, 6);
  if (shown.length === 0) return null;

  return (
    <svg viewBox={`0 0 ${shown.length * BAY_WIDTH} 150`} preserveAspectRatio="xMidYMax meet" className="block h-37.5 w-full">
      {shown.map((session, index) => {
        const isWaiting = session.status === "scheduled";
        return (
          <g key={session.id} transform={`translate(${index * BAY_WIDTH + 56} 146)`}>
            <g transform={`scale(${SCALE})`}>
              <TreatmentBay figure={isWaiting && session.patient ? getPersonFigure(session.patient) : null} />
            </g>
            <g transform="translate(17 -74)">
              <rect
                x={-25}
                y={-12}
                width={50}
                height={24}
                rx={2}
                fill={isWaiting ? "var(--color-plaque)" : "var(--color-leaf)"}
                stroke="var(--color-navy)"
              />
              <text
                y={5.5}
                textAnchor="middle"
                className="font-display text-[15px] font-bold"
                fill={isWaiting ? "var(--color-navy)" : "var(--color-white)"}
              >
                {isWaiting ? session.plannedTime : "Done"}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
