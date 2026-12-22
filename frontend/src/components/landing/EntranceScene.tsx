import { Chair } from "@/components/illustrations/Chair";
import { DepartmentSign } from "@/components/illustrations/DepartmentSign";
import { Doors } from "@/components/illustrations/Doors";
import { Person } from "@/components/illustrations/Person";
import { Plant } from "@/components/illustrations/Plant";
import { DEPARTMENT_NAME, DEPARTMENT_NAME_ARABIC } from "@/config/app";

// The first room of the tour: the department's doors open as the page loads, and someone steps in.
export function EntranceScene() {
  return (
    <>
      <DepartmentSign x={985} y={160} english={DEPARTMENT_NAME} arabic={DEPARTMENT_NAME_ARABIC} />
      <Doors x={985} floor={730} width={300} height={500} leafClassName="animate-door-open">
        <g transform="translate(0 -4) scale(2)">
          <g className="origin-bottom animate-arrive [transform-box:fill-box]">
            <Person figure={{ look: "hijab", skin: 1, cloth: 3, trousers: 1 }} pose="stand" />
          </g>
        </g>
      </Doors>
      <g transform="translate(700 730) scale(2.05)">
        <Chair />
      </g>
      <Plant x={1270} y={730} scale={1.5} />
    </>
  );
}
