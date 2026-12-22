// The delete dialog tells the waiting room in the header that a patient is leaving, so they can
// walk out of the door while the record is deleted. A browser event: the two are far apart on the page.
// If the database refuses, a second event brings them back to their chair.
const LEAVING_EVENT = "his:patient-leaving";
const STAYING_EVENT = "his:patient-staying";

export function announcePatientLeaving(patientId: number) {
  window.dispatchEvent(new CustomEvent<number>(LEAVING_EVENT, { detail: patientId }));
}

export function announcePatientStaying(patientId: number) {
  window.dispatchEvent(new CustomEvent<number>(STAYING_EVENT, { detail: patientId }));
}

function listen(eventName: string, handler: (patientId: number) => void): () => void {
  const listener = (event: Event) => handler((event as CustomEvent<number>).detail);
  window.addEventListener(eventName, listener);
  return () => window.removeEventListener(eventName, listener);
}

export function onPatientLeaving(handler: (patientId: number) => void): () => void {
  return listen(LEAVING_EVENT, handler);
}

export function onPatientStaying(handler: (patientId: number) => void): () => void {
  return listen(STAYING_EVENT, handler);
}
