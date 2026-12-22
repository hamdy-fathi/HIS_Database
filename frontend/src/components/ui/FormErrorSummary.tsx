"use client"; // moves the focus to the list of problems after a failed save

import { useEffect, useRef } from "react";

type FormErrorSummaryProps = {
  errors: Record<string, string | undefined>; // field name → problem; a new object after every save attempt
  labels: Record<string, string>; // field name → its label, in the order the fields have on the form
  purpose: string; // what fixing them allows, e.g. "to save this patient"
};

// Every problem in one place at the top of a form, each linked to its field. It takes the focus
// after a failed save, so it is seen and read out first.
export function FormErrorSummary({ errors, labels, purpose }: FormErrorSummaryProps) {
  const summaryRef = useRef<HTMLDivElement>(null);
  const inFormOrder = new Set([...Object.keys(labels), ...Object.keys(errors)]);
  const fields = [...inFormOrder].filter((field) => errors[field]);

  useEffect(() => {
    if (fields.length > 0) summaryRef.current?.focus();
  }, [errors, fields.length]);

  if (fields.length === 0) return null;

  return (
    <div
      ref={summaryRef}
      tabIndex={-1}
      role="alert"
      className="animate-rise rounded-[4px] border-2 border-danger px-5 py-4 focus:outline-none"
    >
      <p className="font-semibold text-danger">
        Fix {fields.length === 1 ? "1 field" : `${fields.length} fields`} {purpose}:
      </p>
      <ul className="mt-2 list-disc gap-x-12 space-y-0.5 pl-6 text-base md:columns-2 xl:columns-3 [&>li]:break-inside-avoid">
        {fields.map((field) => (
          <li key={field}>
            <a href={`#${field}`} className="font-semibold text-ink underline">
              {labels[field] ?? field}
            </a>
            : {errors[field]}
          </li>
        ))}
      </ul>
    </div>
  );
}
