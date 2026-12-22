import { TreatmentBay } from "@/components/illustrations/TreatmentBay";
import { StatePanel } from "@/components/ui/StatePanel";

type EmptyTreatmentRoomProps = {
  title: string;
  description: string;
  actions?: React.ReactNode;
};

// An empty dialysis list: a treatment chair with nobody in it.
export function EmptyTreatmentRoom({ title, description, actions }: EmptyTreatmentRoomProps) {
  return (
    <StatePanel
      picture={
        <svg viewBox="-190 -290 460 300" aria-hidden="true" className="h-28 w-auto">
          <TreatmentBay figure={null} />
        </svg>
      }
      title={title}
      description={description}
      actions={actions}
    />
  );
}
