"use client"; // reads the chosen date back as it changes

import { useState } from "react";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { formatAge, formatDate } from "@/modules/patients/format";

type DateOfBirthFieldProps = {
  defaultValue: string;
  error?: string;
};

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// The browser shows the date in its own order (often month/day). Reading it back in words,
// "17 May 1999 · 27 years old", catches a swapped day and month before it is saved.
export function DateOfBirthField({ defaultValue, error }: DateOfBirthFieldProps) {
  const [value, setValue] = useState(defaultValue);
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const isReadable = ISO_DATE_PATTERN.test(value) && value <= today;

  return (
    <FormField
      name="dateOfBirth"
      label="Date of birth"
      error={error}
      hint={
        isReadable ? (
          <span key={value} className="inline-block animate-fade font-bold text-ink-2">
            {formatDate(value)} · {formatAge(value, now)} old
          </span>
        ) : (
          "Check the day and month before saving."
        )
      }
    >
      <Input
        name="dateOfBirth"
        type="date"
        defaultValue={defaultValue}
        max={today}
        required
        onChange={(event) => setValue(event.target.value)}
      />
    </FormField>
  );
}
