import Form from "next/form";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";

type PatientSearchProps = {
  query: string;
};

// A plain GET form: searching changes the URL (?q=…), so a search can be refreshed or shared.
export function PatientSearch({ query }: PatientSearchProps) {
  return (
    <Form action="/patients" role="search" className="flex w-full max-w-md items-center gap-2">
      <label htmlFor="patient-search" className="sr-only">
        Search patients by name or ID
      </label>
      <div className="relative flex-1">
        <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
        <Input
          id="patient-search"
          name="q"
          type="search"
          defaultValue={query}
          placeholder="Search by name or ID"
          className="pl-10"
        />
      </div>
      <Button type="submit" variant="secondary">
        Search
      </Button>
      {query && (
        <Link href="/patients" className="px-1 text-sm font-semibold whitespace-nowrap text-primary-700 hover:underline">
          Clear
        </Link>
      )}
    </Form>
  );
}
