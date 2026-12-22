import { cn } from "@/lib/cn";

type DetailGridProps = {
  details: { label: string; value: React.ReactNode }[]; // an empty value shows as "Not recorded"
  isHalfWidth?: boolean; // on half a page: two columns, never three
  className?: string; // position only
};

// Each label above its value, in columns: the details of one thing across a wide board. In a narrow
// column use DetailList, with the labels beside the values.
export function DetailGrid({ details, isHalfWidth = false, className }: DetailGridProps) {
  return (
    <dl className={cn("grid grid-cols-2 content-start gap-x-8 gap-y-5", !isHalfWidth && "xl:grid-cols-3", className)}>
      {details.map((detail) => (
        <div key={detail.label} className="min-w-0">
          <dt className="text-base text-muted">{detail.label}</dt>
          <dd className={detail.value ? "font-semibold wrap-break-word" : "text-muted"}>{detail.value || "Not recorded"}</dd>
        </div>
      ))}
    </dl>
  );
}
