import { cn } from "@/lib/cn";

type BrandHeadlineProps = {
  as?: "h1" | "p"; // h1 on the landing page; a <p> on the sign-in page, where "Staff sign in" is the h1
  className?: string; // the size, e.g. "text-[clamp(3rem,5.4vw,5rem)]"
};

// "PATIENT RECORDS" in the expanded brand lettering, one word per line, in one colour.
export function BrandHeadline({ as: Tag = "h1", className }: BrandHeadlineProps) {
  return (
    <Tag className={cn("leading-[0.88] font-extrabold tracking-tight uppercase font-stretch-expanded", className)}>
      <span className="block">Patient</span>
      <span className="block">records</span>
    </Tag>
  );
}
