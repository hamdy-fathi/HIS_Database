import type { PersonFigure, PersonLook } from "@/components/illustrations/Person";
import type { Sex } from "@/lib/person-validation";

const LOOKS: Record<Sex, PersonLook[]> = {
  female: ["hijab", "long", "bob"],
  male: ["short", "beard", "grey"],
};

// How a person is drawn: patients in the waiting and treatment rooms, doctors in their doorways.
// It comes from the ID and sex only, so the same person always looks the same. It is a drawing,
// never a likeness: the photo is the likeness.
export function getPersonFigure({ id, sex }: { id: number; sex: Sex }): PersonFigure {
  return {
    look: LOOKS[sex][id % 3],
    skin: ((id % 4) + 1) as PersonFigure["skin"],
    cloth: (((id * 7) % 6) + 1) as PersonFigure["cloth"],
    trousers: ((id % 3) + 1) as PersonFigure["trousers"],
  };
}
