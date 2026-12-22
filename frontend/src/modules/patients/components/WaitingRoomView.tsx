import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { getPatients } from "@/modules/patients/api";
import { WaitingRoomStrip } from "@/modules/patients/components/WaitingRoomStrip";
import { getPersonFigure } from "@/lib/person-figure";
import { parsePage, parsePatientId, parseQuery } from "@/modules/patients/list-url";

type WaitingRoomViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Everyone on the current list page, seated in the header's waiting room. It reads the URL
// (page, and ?created= for the patient who has just arrived), so it renders inside <Suspense>.
export async function WaitingRoomView({ searchParams }: WaitingRoomViewProps) {
  // The header draws this beside the page, not inside it, so it checks the role itself.
  if (!can(await getCurrentUser(), "viewPatients")) return null;

  const params = await searchParams;
  const { patients } = await getPatients({ page: parsePage(params.page), query: parseQuery(params.q) });
  const seats = patients.map((patient) => ({
    id: patient.id,
    firstName: patient.fullName.split(/\s+/)[0],
    figure: getPersonFigure(patient),
  }));

  // key: a new page of patients (after a save, delete or page turn) starts a fresh room.
  return (
    <WaitingRoomStrip
      key={seats.map((seat) => seat.id).join("-")}
      seats={seats}
      arrivingId={parsePatientId(params.created)}
    />
  );
}
