import type { DayOfWeek } from "@/modules/doctors/types";

export const DAY_LABELS: Record<DayOfWeek, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};

// What the last change did (?done=), on the pages that show a doctor's hours and calendar.
export const SCHEDULE_DONE_MESSAGES: Record<string, string> = {
  "hours-added": "Hours added. Patients can book them now.",
  "hours-saved": "Hours changed.",
  "hours-removed": "Hours removed.",
  "calendar-saved": "Calendar linked. Upcoming visits are being copied into it.",
  "calendar-removed": "Calendar unlinked. Its upcoming visits were taken out of it.",
  "profile-saved": "Profile saved.",
  "photo-failed": "The doctor was saved, but the photo was refused. Choose a JPEG, PNG or WebP of 10 MB or less.",
};
