"use client"; // previews the chosen photo and checks it before upload

import { useEffect, useRef, useState } from "react";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Icon } from "@/components/ui/Icon";
import { PatientPhoto } from "@/modules/patients/components/PatientPhoto";
import { ALLOWED_PHOTO_TYPES, MAX_PHOTO_BYTES } from "@/modules/patients/validation";

type PhotoFieldProps = {
  patientName: string; // as typed so far: the tile shows its initials until a photo is chosen
  currentPhotoUrl?: string | null; // edit only: the photo already saved
  error?: string; // from the server
};

// The photo tile on the left, a drop area on the right. The drop area is a <label> for the
// file input, which is visually hidden but still reached with the keyboard.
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
  const shownError = checkError ?? error;

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
      <div className="flex flex-col items-center gap-2">
        {shownPhotoUrl || patientName.trim() ? (
          <PatientPhoto
            key={shownPhotoUrl ?? patientName}
            photoUrl={shownPhotoUrl}
            patientName={patientName.trim() || "New patient"}
            size="large"
            className="animate-fade shadow-card"
          />
        ) : (
          <span
            role="img"
            aria-label="No photo yet"
            className="flex size-28 items-center justify-center rounded-[18px] bg-primary-soft text-primary-text"
          >
            <Icon name="user" className="size-10" />
          </span>
        )}
        <p className="text-[13px] font-semibold text-muted">
          {previewUrl ? "New photo" : shownPhotoUrl ? "Current photo" : "No photo"}
        </p>
      </div>

      <div className="flex flex-1 flex-col gap-2">
        <label htmlFor="photo" className="flex items-baseline gap-2 text-sm font-semibold text-ink">
          {currentPhotoUrl ? "Replace photo" : "Patient photo"}
          <span className="font-normal text-muted">Optional</span>
        </label>
        <input
          ref={inputRef}
          id="photo"
          name="photo"
          type="file"
          accept={ALLOWED_PHOTO_TYPES.join(",")}
          onChange={handleChange}
          aria-describedby={["photo-hint", shownError ? "photo-error" : ""].filter(Boolean).join(" ")}
          aria-invalid={shownError ? true : undefined}
          className="peer sr-only"
        />
        <label
          htmlFor="photo"
          className="group/drop flex cursor-pointer items-center gap-4 rounded-[14px] border-[1.5px] border-dashed border-input-border bg-surface-2 p-5 transition-colors hover:border-primary hover:bg-primary-soft peer-focus-visible:border-primary peer-focus-visible:ring-4 peer-focus-visible:ring-ring peer-aria-invalid:border-danger"
        >
          <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-primary-soft text-primary-text group-hover/drop:animate-nudge">
            <Icon name="upload" className="size-[22px]" />
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="font-bold text-primary-text">Choose a photo</span>
            <span id="photo-hint" className="text-[13px] text-muted">
              JPEG, PNG or WebP, up to 5 MB. A clear, front-facing photo works best.
            </span>
          </span>
        </label>
        {shownError && <ErrorMessage id="photo-error">{shownError}</ErrorMessage>}
      </div>
    </div>
  );
}
