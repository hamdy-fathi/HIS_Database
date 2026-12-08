"use client"; // previews the chosen photo and checks it before upload

import { useEffect, useRef, useState } from "react";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { PatientPhoto } from "@/modules/patients/components/PatientPhoto";

const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // 2 MB, the same limit the server checks

type PhotoFieldProps = {
  patientName: string;
  currentPhotoUrl?: string | null; // edit only: the photo already saved
  error?: string; // from the server
};

export function PhotoField({ patientName, currentPhotoUrl, error }: PhotoFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [checkError, setCheckError] = useState<string | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [wasCleared, setWasCleared] = useState(false);

  // The reset handler below needs the latest preview without re-subscribing.
  const previewUrlRef = useRef<string | null>(null);

  // Free the preview's memory when it is replaced or the field goes away.
  useEffect(() => {
    previewUrlRef.current = previewUrl;
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // React empties the form after every save attempt. If the save failed, the chosen photo is
  // gone too, so the preview is cleared and staff are told to choose it again.
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    function handleReset() {
      if (previewUrlRef.current) setWasCleared(true);
      setPreviewUrl(null);
      setRemovePhoto(false);
    }
    form.addEventListener("reset", handleReset);
    return () => form.removeEventListener("reset", handleReset);
  }, []);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setWasCleared(false);
    setCheckError(null);
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    // Checked here for quick feedback; the server checks again.
    const problem = !ALLOWED_PHOTO_TYPES.includes(file.type)
      ? "The photo must be a JPEG, PNG or WebP image."
      : file.size > MAX_PHOTO_BYTES
        ? "The photo must be 2 MB or smaller."
        : null;
    if (problem) {
      event.target.value = "";
      setPreviewUrl(null);
      setCheckError(problem);
      return;
    }

    setRemovePhoto(false);
    setPreviewUrl(URL.createObjectURL(file));
  }

  const isEditing = currentPhotoUrl !== undefined;
  const shownPhotoUrl = previewUrl ?? (removePhoto ? null : (currentPhotoUrl ?? null));

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
      <div className="space-y-2 text-center">
        <PatientPhoto photoUrl={shownPhotoUrl} patientName={patientName || "New patient"} size="large" />
        <p className="text-xs font-semibold text-slate-500">
          {previewUrl ? "New photo" : shownPhotoUrl ? "Current photo" : "No photo"}
        </p>
      </div>

      <div className="flex-1 space-y-3">
        <FormField
          name="photo"
          label={isEditing && currentPhotoUrl ? "Replace photo" : "Patient photo"}
          optional
          hint="JPEG, PNG or WebP, up to 2 MB. A clear, front-facing photo works best."
          error={checkError ?? error}
        >
          <Input ref={inputRef} name="photo" type="file" accept={ALLOWED_PHOTO_TYPES.join(",")} onChange={handleChange} />
        </FormField>

        {wasCleared && (
          <p className="rounded-lg bg-primary-50 px-3 py-2 text-sm text-primary-900">
            Choose the photo again. The browser clears a file field when a save fails.
          </p>
        )}

        {isEditing && currentPhotoUrl && !previewUrl && (
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              name="removePhoto"
              checked={removePhoto}
              onChange={(event) => setRemovePhoto(event.target.checked)}
              className="size-4 rounded border-slate-300"
            />
            Remove the current photo
          </label>
        )}
      </div>
    </div>
  );
}
