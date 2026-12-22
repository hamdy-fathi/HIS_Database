"use client"; // needs useActionState to show validation errors

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { formatDoctorName, type DoctorSummary } from "@/modules/doctors/types";
import { addTeamMemberAction } from "@/modules/operations/actions";
import { COMMON_ROLES } from "@/modules/operations/components/TeamFields";

type TeamMemberFormProps = {
  operationId: number;
  patientId: number;
  doctors: DoctorSummary[]; // the ones not on the team yet
};

const fieldLabels = { doctorId: "Doctor", role: "Role" };

// The API's way to grow the team: a doctor of the team adds one doctor at a time. Nobody is removed.
export function TeamMemberForm({ operationId, patientId, doctors }: TeamMemberFormProps) {
  const [{ errors }, formAction, isPending] = useActionState(addTeamMemberAction.bind(null, operationId, patientId), { errors: {} });

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex flex-col gap-5">
      <h2 className="font-display text-2xl font-bold">Add a doctor to the team</h2>
      <FormErrorSummary errors={errors} labels={fieldLabels} purpose="to add this doctor" />
      {doctors.length === 0 ? (
        <p className="rounded-[4px] bg-zebra px-4 py-3.5 text-muted">Every doctor of the department is on this team.</p>
      ) : (
        <>
          <FormField name="doctorId" label={fieldLabels.doctorId} error={errors.doctorId}>
            <Select name="doctorId" defaultValue="">
              <option value="">Choose a doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {formatDoctorName(doctor)}
                </option>
              ))}
            </Select>
          </FormField>
          <datalist id="team-roles">
            {COMMON_ROLES.map((role) => (
              <option key={role} value={role} />
            ))}
          </datalist>
          <FormField name="role" label={fieldLabels.role} hint="For example Assistant surgeon" error={errors.role}>
            <Input name="role" list="team-roles" maxLength={100} autoComplete="off" required />
          </FormField>
          <Button type="submit" variant="quiet" disabled={isPending} className="self-start">
            {isPending ? "Adding…" : "Add doctor"}
          </Button>
        </>
      )}
    </form>
  );
}
