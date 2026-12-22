import { FormColumns } from "@/components/ui/FormColumns";
import { getDoctorCalendar, getWeeklyHours } from "@/modules/doctors/api";
import { CalendarLinkPanel } from "@/modules/doctors/components/CalendarLinkPanel";
import { WeeklyHoursPanel } from "@/modules/doctors/components/WeeklyHoursPanel";
import type { DoctorOwner } from "@/modules/doctors/types";

type DoctorSchedulePanelsProps = {
  owner: DoctorOwner;
  editingId: number | null; // ?hours= : the window being changed
  pageHref: string; // the page they sit on, without its query
};

// A doctor's week: clinic hours beside the calendar they are copied into. On the admin's edit page
// for any doctor, and on the doctor's own profile page.
export async function DoctorSchedulePanels({ owner, editingId, pageHref }: DoctorSchedulePanelsProps) {
  const [hours, calendar] = await Promise.all([getWeeklyHours(owner), getDoctorCalendar(owner)]);

  return (
    <div className="mt-14 border-t-2 border-field-line pt-10">
      <FormColumns>
        <WeeklyHoursPanel owner={owner} hours={hours} editingId={editingId} pageHref={pageHref} />
        {calendar && <CalendarLinkPanel owner={owner} calendar={calendar} />}
      </FormColumns>
    </div>
  );
}
