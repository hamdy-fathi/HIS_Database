import { NotFoundPanel } from "@/components/ui/NotFoundPanel";

// Shown inside the app shell for a record that does not exist (e.g. /patients/9999), and for a
// Phase 2 page opened on the real API before its endpoints exist.
export default function NotFound() {
  return <NotFoundPanel />;
}
