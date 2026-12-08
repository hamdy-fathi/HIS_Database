"use client"; // previews the chosen photo and checks it before upload

import { useEffect, useRef, useState } from "react";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { PatientPhoto } from "@/modules/patients/components/PatientPhoto";
import { ALLOWED_PHOTO_TYPES, MAX_PHOTO_BYTES } from "@/modules/patients/validation";

type PhotoFieldProps = {
  patientName: string;
  currentPhotoUrl?: string | null; // edit only: the photo already saved
  error?: string; // from the server
};

export function PhotoField({ patientName, currentPhotoUrl, error }: PhotoFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [checkError, setCheckError] = useState<string | null>(null);
  // The chosen photo, kept so it can be put back after a failed save (see below).
  const chosenPhotoRef = useRef<File | null>(null);

  // Free the preview's memory when it is replaced or the field goes away.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // React empties the form after every save attempt, file input included. Without this, a save
  // that failed on another field would lose the photo, and the corrected save would go without it.
  // The "reset" event fires before the browser clears the fields, so the photo goes back right after.
  useEffect(() => {
    const input = inputRef.current;
    const form = input?.form;
    if (!input || !form) return;
    function handleReset() {
      setTimeout(() => {
        const photo = chosenPhotoRef.current;
        if (!photo || !input) return;
        const files = new DataTransfer();
        files.items.add(photo);
        input.files = files.files;
      });
    }
    form.addEventListener("reset", handleReset);
    return () => form.removeEventListener("reset", handleReset);
  }, []);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    chosenPhotoRef.current = null;
    setCheckError(null);
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    // Checked here for quick feedback; the server checks again.
    const problem = !ALLOWED_PHOTO_TYPES.includes(file.type)
      ? "The photo must be a JPEG, PNG or WebP image."
      : file.size > MAX_PHOTO_BYTES
        ? "The photo must be 5 MB or smaller."
        : null;
    if (problem) {
      event.target.value = "";
      setPreviewUrl(null);
      setCheckError(problem);
      return;
    }

    chosenPhotoRef.current = file;
    setPreviewUrl(URL.createObjectURL(file));
  }

  const shownPhotoUrl = previewUrl ?? currentPhotoUrl ?? null;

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
          label={currentPhotoUrl ? "Replace photo" : "Patient photo"}
          optional
          hint="JPEG, PNG or WebP, up to 5 MB. A clear, front-facing photo works best."
          error={checkError ?? error}
        >
          <Input ref={inputRef} name="photo" type="file" accept={ALLOWED_PHOTO_TYPES.join(",")} onChange={handleChange} />
        </FormField>
      </div>
    </div>
  );
}
