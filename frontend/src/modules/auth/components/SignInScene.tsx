import { Chair } from "@/components/illustrations/Chair";
import { DepartmentSign } from "@/components/illustrations/DepartmentSign";
import { Doors } from "@/components/illustrations/Doors";
import { Person, type PersonFigure } from "@/components/illustrations/Person";
import { Plant } from "@/components/illustrations/Plant";
import { RoomWalls } from "@/components/illustrations/RoomWalls";
import { DEPARTMENT_NAME, DEPARTMENT_NAME_ARABIC } from "@/config/app";

// Who you see through the doors once they open. Drawings, not patients.
const WAITING: PersonFigure[] = [
  { look: "hijab", skin: 1, cloth: 5, trousers: 1 },
  { look: "grey", skin: 2, cloth: 2, trousers: 2 },
  { look: "long", skin: 3, cloth: 1, trousers: 3 },
];

// The department's double doors, beside the sign-in form. They swing open while you are being
// signed in: the page sets aria-busy on the form, and the leaves read it through `group-has`.
// The whole drawing fits its panel, and the walls run on past its sides; only the short panel of
// small screens cuts off the top.
export function SignInScene() {
  return (
    <svg viewBox="0 0 800 850" preserveAspectRatio="xMidYMax meet" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-full w-full overflow-visible max-lg:h-[150%]">
      <RoomWalls width={3200} x={-1200} dadoTop={520} floorTop={780} height={850} />
      <DepartmentSign x={400} y={150} english={DEPARTMENT_NAME} arabic={DEPARTMENT_NAME_ARABIC} />
      <Doors x={400} floor={780} width={330} height={540} openClassName="group-has-[form[aria-busy=true]]:scale-x-[0.16]">
        {WAITING.map((figure, index) => (
          <g key={figure.look} transform={`translate(${(index - 1) * 80} -8) scale(1.15)`}>
            <Chair />
            <Person figure={figure} />
          </g>
        ))}
      </Doors>
      <Plant x={660} y={780} scale={1.45} />
    </svg>
  );
}
