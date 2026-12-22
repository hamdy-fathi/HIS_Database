import { Suspense } from "react";
import { TreatmentRoomView } from "@/modules/dialysis/components/TreatmentRoomView";

// The dialysis page's treatment room, drawn in the header under the signs.
export default function DialysisScenePage() {
  return (
    <Suspense fallback={null}>
      <TreatmentRoomView />
    </Suspense>
  );
}
