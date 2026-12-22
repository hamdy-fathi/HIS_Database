import { matchesWords } from "@/lib/search";

// Finds patients by name or ID, wherever a list of them can be searched. Every word must be
// somewhere in the name, in any order; a number must be the exact patient ID.
export function matchesPatientSearch(patient: { id: number; fullName: string }, query: string): boolean {
  return String(patient.id) === query || matchesWords(patient.fullName, query);
}
