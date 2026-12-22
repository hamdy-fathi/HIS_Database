// The API's rules for a person's photo, checked in the browser first and again before upload.
export const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024; // 10 MB, the API's limit (max_upload_bytes)

export function validatePhoto(photo: File | null): string | undefined {
  if (!photo) return;
  if (!ALLOWED_PHOTO_TYPES.includes(photo.type)) return "The photo must be a JPEG, PNG or WebP image.";
  if (photo.size > MAX_PHOTO_BYTES) return "The photo must be 10 MB or smaller.";
}
