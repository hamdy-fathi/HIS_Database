import { cn } from "@/lib/cn";

type BoardProps = {
  className?: string;
  children: React.ReactNode;
};

// A sheet in a wooden frame, like the notice boards in the corridor: the one thing a page is about
// (a patient, a visit). One per page; everything else sits straight on the page.
export function Board({ className, children }: BoardProps) {
  return (
    <div className={cn("border-[10px] border-wood bg-paper p-5 text-ink outline-2 outline-wood-dark", className)}>{children}</div>
  );
}
