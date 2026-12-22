import { NotFoundPanel } from "@/components/ui/NotFoundPanel";

// An address that matches no page at all, e.g. a mistyped link. It has no app header.
export default function NotFound() {
  return (
    <main className="px-5 py-16">
      <NotFoundPanel />
    </main>
  );
}
