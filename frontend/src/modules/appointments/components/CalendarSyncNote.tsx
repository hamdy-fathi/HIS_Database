import { Notice } from "@/components/ui/Notice";

type CalendarSyncNoteProps = {
  className?: string;
};

// The honest part of the calendar sync: the states are simulated until the backend really syncs.
// Remove this component when it does.
export function CalendarSyncNote({ className }: CalendarSyncNoteProps) {
  return (
    <Notice icon="cloud" className={className}>
      <span className="font-semibold">Simulated sync.</span> Nothing is sent to Google yet. These labels show what the
      doctor&apos;s calendar will hold once the backend is connected.
    </Notice>
  );
}
