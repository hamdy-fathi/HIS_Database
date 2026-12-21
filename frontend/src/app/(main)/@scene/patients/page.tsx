import { Suspense } from "react";
import { WaitingRoomView } from "@/modules/patients/components/WaitingRoomView";

type PatientsScenePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// The patient list's waiting room, drawn in the header between the signs.
// The URL is read inside the boundary, not here (see WaitingRoomView).
export default function PatientsScenePage({ searchParams }: PatientsScenePageProps) {
  return (
    <Suspense fallback={null}>
      <WaitingRoomView searchParams={searchParams} />
    </Suspense>
  );
}
