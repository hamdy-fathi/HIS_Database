import { cn } from "@/lib/cn";

type DetailListProps = {
  details: { label: string; value: React.ReactNode }[]; // an empty value shows as "Not recorded"
  className?: string;
};

// Labels and values side by side: the details of a patient, a visit, a schedule.
export function DetailList({ details, className }: DetailListProps) {
  return (
    <dl className={cn("grid grid-cols-[minmax(7rem,auto)_minmax(0,1fr)] gap-x-5 gap-y-1.5", className)}>
      {details.map((detail) => (
        <div key={detail.label} className="contents">
          <dt className="text-muted">{detail.label}</dt>
          <dd className={detail.value ? "font-semibold wrap-break-word" : "text-muted"}>{detail.value || "Not recorded"}</dd>
        </div>
      ))}
    </dl>
  );
}
