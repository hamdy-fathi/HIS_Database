// "Mariam Nabil" → "MN": the first letters of the first two names, for photo tiles and avatars.
export function getInitials(fullName: string): string {
  return fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}
