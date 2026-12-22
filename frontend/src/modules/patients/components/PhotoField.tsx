"use client"; // previews the chosen photo and checks it before upload

import { useEffect, useRef, useState } from "react";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { cn } from "@/lib/cn";
import { PatientPhoto } from "@/modules/patients/components/PatientPhoto";
import { ALLOWED_PHOTO_TYPES, MAX_PHOTO_BYTES } from "@/modules/patients/validation";

type PhotoFieldProps = {
  patientName: string; // as typed so far: the arch shows its initials until a photo is chosen
  currentPhotoUrl?: string | null; // edit only: the photo already saved
  error?: string; // from the server
  onPreviewChange?: (previewUrl: string | null) => void; // the record board shows the chosen photo too
  className?: string;
};

const pickClasses =
  "relative inline-flex h-11 cursor-pointer items-center rounded-[4px] border-2 border-field-line px-4 text-base font-semibold text-ink transition-colors hover:bg-zebra";

// The photo in its arch, with Choose photo and Remove photo. The file input itself is visually
// hidden but still reached with the keyboard; its label is the Choose button.
export function PhotoField({ patientName, currentPhotoUrl, error, onPreviewChange, className }: PhotoFieldProps) {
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

  function showPreview(url: string | null) {
    setPreviewUrl(url);
    onPreviewChange?.(url);
  }

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    chosenPhotoRef.current = null;
    setCheckError(null);
    if (!file) {
      showPreview(null);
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
      showPreview(null);
      setCheckError(problem);
      return;
    }

    chosenPhotoRef.current = file;
    showPreview(URL.createObjectURL(file));
  }

  // Drops the photo chosen in this visit. A photo already saved stays: the API has no way to remove it.
  function removeChosenPhoto() {
    chosenPhotoRef.current = null;
    if (inputRef.current) inputRef.current.value = "";
    showPreview(null);
    inputRef.current?.focus();
  }

  const shownPhotoUrl = previewUrl ?? currentPhotoUrl ?? null;
  const shownError = checkError ?? error;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <span className="flex items-baseline gap-2 font-semibold text-ink">
        Photo <span className="font-normal text-muted">optional</span>
      </span>
      <div className="flex items-center gap-5">
        <PatientPhoto
          key={shownPhotoUrl ?? "none"}
          photoUrl={shownPhotoUrl}
          patientName={patientName.trim() || "New patient"}
          size="medium"
          className="animate-fade"
        />
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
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
              className={cn(pickClasses, "peer-focus-visible:outline-4 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sun")}
            >
              {currentPhotoUrl || previewUrl ? "Choose another photo" : "Choose photo"}
            </label>
            {previewUrl && (
              <button type="button" onClick={removeChosenPhoto} className={pickClasses}>
                Remove photo
              </button>
            )}
          </div>
          <p id="photo-hint" className="text-base text-muted">
            {previewUrl ? "New photo, saved with the record." : "JPEG, PNG or WebP, up to 5 MB. A clear, front-facing photo works best."}
          </p>
        </div>
      </div>
      {shownError && <ErrorMessage id="photo-error">{shownError}</ErrorMessage>}
    </div>
  );
}
