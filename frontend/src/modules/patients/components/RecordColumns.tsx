import { cn } from "@/lib/cn";

type RecordColumnsProps = {
  board: React.ReactNode; // <PatientBoard>
  history: React.ReactNode; // <PatientHistory>
  historyLength: number;
  files?: React.ReactNode; // <PatientFiles>, where there are files to show
};

const SHORT_HISTORY = 4; // entries

// The two sides of a patient's record, for staff and for the patient: the board, and the history
// beside it. The files go under the board, or under a history too short to stand next to it alone.
export function RecordColumns({ board, history, historyLength, files }: RecordColumnsProps) {
  if (!files) {
    return (
      <div className="grid animate-rise items-start gap-x-[5%] gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {board}
        {history}
      </div>
    );
  }

  const isShort = historyLength < SHORT_HISTORY;
  return (
    <div className="grid animate-rise items-start gap-x-[5%] gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_1fr]">
      <div className={cn(isShort && "lg:row-span-2")}>{board}</div>
      <div className={cn("lg:col-start-2 lg:row-start-1", !isShort && "lg:row-span-2")}>{history}</div>
      <div className={cn(isShort && "lg:col-start-2")}>{files}</div>
    </div>
  );
}
