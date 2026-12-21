// The delete dialog tells the waiting room in the header that a patient is leaving, so they can
// walk out of the door while the record is deleted. A browser event: the two are far apart on the page.
const LEAVING_EVENT = "his:patient-leaving";

export function announcePatientLeaving(patientId: number) {
  window.dispatchEvent(new CustomEvent<number>(LEAVING_EVENT, { detail: patientId }));
}

export function onPatientLeaving(handler: (patientId: number) => void): () => void {
  const listener = (event: Event) => handler((event as CustomEvent<number>).detail);
  window.addEventListener(LEAVING_EVENT, listener);
  return () => window.removeEventListener(LEAVING_EVENT, listener);
}
