// Beside the "Register patient" title: the record has no ID until it is saved.
export function PatientIdOnSave() {
  return (
    <dl className="flex items-center gap-2.5 rounded-[14px] border border-line bg-surface px-3.5 py-2.5 text-sm">
      <dt className="font-semibold text-muted">Patient ID</dt>
      <dd className="rounded-lg bg-amber-soft px-2.5 py-0.5 text-[13px] font-bold text-amber-text">Issued on save</dd>
    </dl>
  );
}
