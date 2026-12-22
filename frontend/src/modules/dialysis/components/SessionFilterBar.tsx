import Form from "next/form";
import Link from "next/link";
import { Button, getButtonClasses } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { SESSION_STATUS_LABELS } from "@/modules/dialysis/labels";
import { SESSION_STATUSES, type SessionListFilters } from "@/modules/dialysis/types";
import { getSessionsUrl, isFiltered } from "@/modules/dialysis/urls";

type SessionFilterBarProps = {
  filters: SessionListFilters;
  today: string;
};

// Narrows the sessions list. Nothing is chosen at first, so the list starts with every session.
// The choices go into the address, so a filtered list can be bookmarked and shared.
export function SessionFilterBar({ filters, today }: SessionFilterBarProps) {
  const isToday = filters.from === today && filters.to === today;
  return (
    <div className="mb-5 flex flex-col gap-3">
      {/* key: after "Show all sessions" or the back button, the fields start again from the address. */}
      <Form
        key={JSON.stringify(filters)}
        action="/dialysis"
        role="search"
        className="grid grid-cols-2 items-end gap-3 lg:grid-cols-[1fr_1fr_1fr_1.6fr_auto]"
      >
        <FormField name="from" label="From">
          <Input name="from" type="date" defaultValue={filters.from ?? ""} />
        </FormField>
        <FormField name="to" label="To">
          <Input name="to" type="date" defaultValue={filters.to ?? ""} />
        </FormField>
        <FormField name="status" label="Status">
          <Select name="status" defaultValue={filters.status ?? ""}>
            <option value="">Any status</option>
            {SESSION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {SESSION_STATUS_LABELS[status]}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField name="q" label="Patient name or ID">
          <Input name="q" type="search" defaultValue={filters.query} autoComplete="off" maxLength={150} />
        </FormField>
        <Button type="submit" variant="quiet" className="h-13 max-lg:col-span-2">
          Show sessions
        </Button>
      </Form>
      <div className="flex flex-wrap gap-3">
        {!isToday && (
          <Link href={getSessionsUrl({ from: today, to: today })} className={getButtonClasses({ variant: "quiet", size: "small" })}>
            Today only
          </Link>
        )}
        {isFiltered(filters) && (
          <Link href={getSessionsUrl()} className={getButtonClasses({ variant: "quiet", size: "small" })}>
            Show all sessions
          </Link>
        )}
      </div>
    </div>
  );
}
