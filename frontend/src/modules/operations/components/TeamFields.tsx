"use client"; // adds and removes rows

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { formatDoctorName, type DoctorSummary } from "@/modules/doctors/types";

type TeamFieldsProps = {
  doctors: DoctorSummary[];
  initialTeam: { doctorId: number; role: string }[];
  error?: string;
};

export const COMMON_ROLES = ["Lead surgeon", "Assistant surgeon", "Anaesthetist", "Nephrologist"];

// The doctors in an operation, each with their role. Every row sends one teamDoctorId and one
// teamRole, in order. The last row can't be removed: an operation has at least one doctor.
export function TeamFields({ doctors, initialTeam, error }: TeamFieldsProps) {
  const [rows, setRows] = useState(() =>
    (initialTeam.length > 0 ? initialTeam : [{ doctorId: 0, role: COMMON_ROLES[0] }]).map((member, key) => ({ ...member, key })),
  );
  const nextKey = useRef(rows.length);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  function addRow() {
    setRows([...rows, { doctorId: 0, role: "", key: nextKey.current++ }]);
  }

  function removeRow(key: number) {
    setRows(rows.filter((row) => row.key !== key));
    addButtonRef.current?.focus(); // the button that had the focus is gone
  }

  return (
    <fieldset id="team" tabIndex={-1} className="min-w-0 focus:outline-none" aria-describedby={error ? "team-error" : undefined}>
      <legend className="mb-1.5 font-semibold">Team</legend>
      <datalist id="team-roles">
        {COMMON_ROLES.map((role) => (
          <option key={role} value={role} />
        ))}
      </datalist>
      <ul className="flex flex-col gap-3">
        {rows.map((row, index) => (
          <li
            key={row.key}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-[4px] bg-zebra p-3 sm:max-lg:grid-cols-[3fr_2fr_auto] xl:grid-cols-[3fr_2fr_auto]"
          >
            <Select
              name="teamDoctorId"
              aria-label={`Doctor ${index + 1}`}
              aria-invalid={error ? true : undefined}
              defaultValue={row.doctorId || ""}
            >
              <option value="">Choose a doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {formatDoctorName(doctor)}
                </option>
              ))}
            </Select>
            <Input
              name="teamRole"
              list="team-roles"
              aria-label={`Role of doctor ${index + 1}`}
              placeholder="Role, e.g. Assistant surgeon"
              defaultValue={row.role}
              maxLength={100}
              autoComplete="off"
              className="col-span-2 row-start-2 sm:max-lg:col-span-1 sm:max-lg:row-start-auto xl:col-span-1 xl:row-start-auto"
            />
            <button
              type="button"
              aria-label={`Remove doctor ${index + 1}`}
              disabled={rows.length === 1}
              onClick={() => removeRow(row.key)}
              className="grid size-12 cursor-pointer place-items-center rounded-[4px] text-ink hover:bg-highlight disabled:invisible"
            >
              <Icon name="x" />
            </button>
          </li>
        ))}
      </ul>
      {error && (
        <div className="mt-2">
          <ErrorMessage id="team-error">{error}</ErrorMessage>
        </div>
      )}
      <Button ref={addButtonRef} variant="quiet" size="small" onClick={addRow} className="mt-3">
        Add doctor
      </Button>
    </fieldset>
  );
}
