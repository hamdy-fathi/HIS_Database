import Form from "next/form";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { cn } from "@/lib/cn";
import { STATUS_LABELS } from "@/modules/appointments/labels";
import { PERIOD_LABELS } from "@/modules/appointments/list-url";
import { APPOINTMENT_STATUSES, type AppointmentFilters } from "@/modules/appointments/types";
import { formatDoctorName, type DoctorSummary } from "@/modules/doctors/types";

type AppointmentFilterBarProps = {
  filters: AppointmentFilters;
  doctors: DoctorSummary[] | null; // null: a doctor's own list, which has no doctor filter
};

// Which visits to show. The choices go into the address, so the list can be bookmarked and shared.
export function AppointmentFilterBar({ filters, doctors }: AppointmentFilterBarProps) {
  return (
    // key: after "Show all" or the back button, the fields start again from the address.
    <Form
      key={JSON.stringify(filters)}
      action="/appointments"
      role="search"
      className={cn(
        "mb-5 grid grid-cols-2 items-end gap-3",
        doctors ? "lg:grid-cols-[1fr_1fr_1.4fr_1.4fr_auto]" : "lg:grid-cols-[1fr_1fr_2fr_auto]",
      )}
    >
      <FormField name="period" label="When">
        <Select name="period" defaultValue={filters.period}>
          {Object.entries(PERIOD_LABELS).map(([period, label]) => (
            <option key={period} value={period}>
              {label}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField name="status" label="Status">
        <Select name="status" defaultValue={filters.status ?? "all"}>
          <option value="all">Any status</option>
          {APPOINTMENT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </Select>
      </FormField>
      {doctors && (
        <FormField name="doctor" label="Doctor" className="max-sm:col-span-2">
          <Select name="doctor" defaultValue={filters.doctorId ?? "all"}>
            <option value="all">All doctors</option>
            {doctors.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {formatDoctorName(doctor)}
              </option>
            ))}
          </Select>
        </FormField>
      )}
      <FormField name="q" label="Patient name or ID" className="max-sm:col-span-2">
        <Input name="q" type="search" defaultValue={filters.query} autoComplete="off" maxLength={150} />
      </FormField>
      <Button type="submit" variant="quiet" className="h-13 max-sm:col-span-2">
        Show visits
      </Button>
    </Form>
  );
}
