import Form from "next/form";
import Link from "next/link";
import { Button, getButtonClasses } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/cn";

type SearchFormProps = {
  action: string; // the list's path, e.g. "/dialysis"
  label: string; // what can be searched for, e.g. "Patient name or ID"
  query: string; // the current search
  keep?: Record<string, string>; // what else stays in the address, e.g. { view: "past" }
  isInline?: boolean; // in a row with other things: the label is inside the box, and read out
};

// A search box over a list. It puts ?q= in the address, so a search can be bookmarked and the
// back button works, even before the page's scripts have loaded.
export function SearchForm({ action, label, query, keep = {}, isInline = false }: SearchFormProps) {
  const kept = new URLSearchParams(keep).toString();
  return (
    <Form action={action} role="search" className={cn("flex flex-wrap items-end gap-2", isInline ? "w-full lg:w-140" : "mb-5")}>
      {Object.entries(keep).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <div className="flex min-w-0 flex-[1_1_11rem] flex-col gap-1.5">
        <label htmlFor="q" className={isInline ? "sr-only" : "font-semibold"}>
          {label}
        </label>
        <Input
          key={query}
          id="q"
          name="q"
          type="search"
          defaultValue={query}
          placeholder={isInline ? label : undefined}
          autoComplete="off"
          maxLength={150}
          className={cn(isInline && "h-11")}
        />
      </div>
      <Button type="submit" variant="quiet" className={isInline ? "h-11 px-4" : "h-13"}>
        Search
      </Button>
      {query && (
        <Link href={kept ? `${action}?${kept}` : action} className={cn(getButtonClasses({ variant: "quiet" }), isInline ? "h-11 px-4" : "h-13")}>
          Show all
        </Link>
      )}
    </Form>
  );
}
