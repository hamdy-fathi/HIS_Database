// The register and edit pages: no scene. Without this, the waiting room would stay in the
// header after a client-side move from the patient list (a slot keeps its last page on soft navigation).
export default function NoScene() {
  return null;
}
