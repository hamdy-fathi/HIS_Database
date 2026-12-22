import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { formatDoctorName } from "@/modules/doctors/types";
import { removeTeamMemberAction } from "@/modules/operations/actions";
import type { Operation } from "@/modules/operations/types";

type TeamMembersListProps = {
  operation: Operation;
  canRemove: boolean; // false while one doctor is left: an operation always has one
};

// The API's team as it is now, each doctor with a button to take them off it.
export function TeamMembersList({ operation, canRemove }: TeamMembersListProps) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-display text-2xl font-bold">The team</h2>
      <ul className="flex flex-col gap-2">
        {operation.team.map(({ doctor, role }) => (
          <li key={doctor.id} className="flex items-center justify-between gap-4 rounded-[4px] bg-zebra px-4 py-3">
            <span>
              <span className="block font-semibold">{formatDoctorName(doctor)}</span>
              <span className="block text-muted">{role}</span>
            </span>
            {canRemove && (
              <ConfirmButton
                label="Remove"
                ariaLabel={`Remove ${formatDoctorName(doctor)}`}
                keepLabel="Keep on the team"
                pendingLabel="Removing…"
                title={`Remove ${formatDoctorName(doctor)} from the team?`}
                size="small"
                action={removeTeamMemberAction.bind(null, operation.id, operation.patient.id, doctor.id)}
              >
                <p>They are no longer part of this operation. They can be added again while it is planned.</p>
              </ConfirmButton>
            )}
          </li>
        ))}
      </ul>
      {!canRemove && <p className="text-muted">An operation needs at least one doctor, so the last one stays.</p>}
    </section>
  );
}
