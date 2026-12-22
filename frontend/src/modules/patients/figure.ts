import type { PersonFigure, PersonLook } from "@/components/illustrations/Person";
import type { Sex } from "@/modules/patients/types";

const LOOKS: Record<Sex, PersonLook[]> = {
  female: ["hijab", "long", "bob"],
  male: ["short", "beard", "grey"],
};

// How a patient is drawn in the waiting room and at the desk. It comes from the ID and sex only,
// so the same patient always looks the same. It is a drawing, never a likeness: the photo is the likeness.
export function getPatientFigure({ id, sex }: { id: number; sex: Sex }): PersonFigure {
  return {
    look: LOOKS[sex][id % 3],
    skin: ((id % 4) + 1) as PersonFigure["skin"],
    cloth: (((id * 7) % 6) + 1) as PersonFigure["cloth"],
    trousers: ((id % 3) + 1) as PersonFigure["trousers"],
  };
}
