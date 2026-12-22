import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { Icon } from "@/components/ui/Icon";
import { formatDate, getHospitalDate } from "@/lib/dates";
import { deletePatientFileAction } from "@/modules/patient-files/actions";
import { FileUploadForm } from "@/modules/patient-files/components/FileUploadForm";
import { FILE_KIND_LABELS, type PatientFile } from "@/modules/patient-files/types";

type PatientFilesProps = {
  patientId: number;
  files: PatientFile[]; // newest first
  canUpload: boolean; // patients read their files; staff also add them
  canDelete: boolean; // mock mode only: the API keeps every file
};

// Scans, reports and referrals, newest first. A file opens in a new tab, or downloads.
export function PatientFiles({ patientId, files, canUpload, canDelete }: PatientFilesProps) {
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
              {canDelete && (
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
      {canUpload && <FileUploadForm patientId={patientId} savedFilenames={files.map((file) => file.filename)} />}
    </section>
  );
}
