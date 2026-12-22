"use client"; // reads the chosen date back as it changes

import { useState } from "react";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { formatAge, formatDate } from "@/lib/dates";
import { getBirthDateLimits, type AgeLimits } from "@/lib/person-validation";

type DateOfBirthFieldProps = {
  defaultValue: string;
  error?: string;
  ageLimits?: AgeLimits; // employees: how young and how old they can be
  marker?: React.ReactNode; // the record part this field fills
};

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// The browser shows the date in its own order (often month/day). Reading it back in words,
// "17 May 1999, 27 years old", catches a swapped day and month before it is saved.
export function DateOfBirthField({ defaultValue, error, ageLimits, marker }: DateOfBirthFieldProps) {
  const [value, setValue] = useState(defaultValue);
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const { earliest, latest } = getBirthDateLimits(ageLimits, today);
  const isReadable = ISO_DATE_PATTERN.test(value) && value <= today;

  return (
    <FormField
      name="dateOfBirth"
      label="Date of birth"
      error={error}
      marker={marker}
      hint={
        isReadable ? (
          <span key={value} className="inline-block animate-fade font-semibold text-ink">
            {formatDate(value)}, {formatAge(value, now)} old
          </span>
        ) : ageLimits ? (
          `At least ${ageLimits.youngest} years old. Check the day and month before saving.`
        ) : (
          "Check the day and month before saving."
        )
      }
    >
      <Input
        name="dateOfBirth"
        type="date"
        defaultValue={defaultValue}
        min={earliest}
        max={latest}
        required
        onChange={(event) => setValue(event.target.value)}
      />
    </FormField>
  );
}
