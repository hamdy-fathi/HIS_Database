import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { Icon } from "@/components/ui/Icon";
import { formatDate, getHospitalDate } from "@/lib/dates";
import { deletePatientFileAction } from "@/modules/patient-files/actions";
import { getPatientFiles } from "@/modules/patient-files/api";
import { FileUploadForm } from "@/modules/patient-files/components/FileUploadForm";
import { FILE_KIND_LABELS } from "@/modules/patient-files/types";

type PatientFilesProps = {
  patientId: number;
  canEdit: boolean; // patients read their files; staff also add and delete them
};

// Scans, reports and referrals, newest first. A file opens in a new tab.
export async function PatientFiles({ patientId, canEdit }: PatientFilesProps) {
  const files = await getPatientFiles(patientId);

  return (
    <section id="files" aria-labelledby="files-title" className="flex scroll-mt-6 flex-col gap-4">
      <h2 id="files-title" className="font-display text-3xl font-bold">
        Files
      </h2>
      {files.length === 0 ? (
        <p className="text-muted">No files yet.</p>
      ) : (
        <ul className="flex flex-col border-t-2 border-field-line">
          {files.map((file) => (
            <li key={file.id} className="flex items-center gap-3 border-b-2 border-field-line py-2.5">
              <Icon name={file.mimeType === "application/pdf" ? "file" : "camera"} className="size-6" />
              <div className="min-w-0 flex-1 leading-snug">
                <a
                  href={file.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block py-1 font-semibold wrap-anywhere text-ink underline decoration-field-line hover:decoration-ink"
                >
                  {file.filename}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                <p className="text-base text-muted">
                  {FILE_KIND_LABELS[file.kind]}, {formatDate(getHospitalDate(file.uploadedAt))}
                  {file.uploadedByName && `, by ${file.uploadedByName}`}
                </p>
              </div>
              {canEdit && (
                <ConfirmButton
                  label="Delete"
                  ariaLabel={`Delete ${file.filename}`}
                  keepLabel="Keep file"
                  pendingLabel="Deleting…"
                  title="Delete this file?"
                  size="small"
                  action={deletePatientFileAction.bind(null, patientId, file.id)}
                >
                  <p className="wrap-anywhere">
                    {file.filename} is removed from the patient&apos;s record. You can&apos;t undo it.
                  </p>
                </ConfirmButton>
              )}
            </li>
          ))}
        </ul>
      )}
      {canEdit && <FileUploadForm patientId={patientId} savedFilenames={files.map((file) => file.filename)} />}
    </section>
  );
}
