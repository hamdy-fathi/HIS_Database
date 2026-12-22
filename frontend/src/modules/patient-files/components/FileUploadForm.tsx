"use client"; // checks the file before it is sent, and shows the result

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { formControlClasses } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { cn } from "@/lib/cn";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { uploadPatientFileAction } from "@/modules/patient-files/actions";
import { FILE_KIND_LABELS, FILE_KINDS } from "@/modules/patient-files/types";
import { ALLOWED_FILE_TYPES, validatePatientFile } from "@/modules/patient-files/validation";

type FileUploadFormProps = {
  patientId: number;
  savedFilenames: string[]; // so "Uploaded …" goes away when that file is deleted again
};

export function FileUploadForm({ patientId, savedFilenames }: FileUploadFormProps) {
  const [{ errors, uploaded }, formAction, isPending] = useActionState(uploadPatientFileAction.bind(null, patientId), {
    errors: {},
    uploaded: null,
  });
  // Found as soon as a file is chosen: too large a file would never reach the server.
  const [chosenProblem, setChosenProblem] = useState<string>();
  const uploadedFilename = uploaded && savedFilenames.includes(uploaded.filename) ? uploaded.filename : null;

  return (
    <form
      key={uploaded?.count} // an uploaded file leaves an empty form behind
      action={formAction}
      onSubmit={submitWithoutReset(formAction)}
      noValidate
      className="flex flex-col gap-4 rounded-[4px] bg-zebra p-4"
    >
      <FormField name="file" label="Add a file" hint="PDF or image, up to 10 MB" error={chosenProblem ?? errors.file}>
        <input
          type="file"
          name="file"
          accept={ALLOWED_FILE_TYPES.join(",")}
          onChange={(event) => {
            const file = event.target.files?.[0] ?? null;
            setChosenProblem(file ? validatePatientFile(file) : undefined);
          }}
          className={cn(
            formControlClasses,
            "cursor-pointer px-1.5 leading-12 file:mr-3 file:h-9 file:cursor-pointer file:rounded-[3px] file:bg-key file:px-3 file:align-middle file:text-base file:font-semibold file:text-on-key",
          )}
        />
      </FormField>
      <div className="flex flex-wrap items-end gap-3">
        <FormField name="kind" label="Kind" error={errors.kind} className="min-w-36 flex-1">
          <Select name="kind" defaultValue="">
            <option value="">Choose</option>
            {FILE_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {FILE_KIND_LABELS[kind]}
              </option>
            ))}
          </Select>
        </FormField>
        <Button type="submit" disabled={isPending || Boolean(chosenProblem)} className="h-13">
          {isPending ? "Uploading…" : "Upload file"}
        </Button>
      </div>
      <p role="status" className={uploadedFilename ? "text-base font-semibold wrap-anywhere" : "sr-only"}>
        {uploadedFilename && `Uploaded ${uploadedFilename}.`}
      </p>
    </form>
  );
}
