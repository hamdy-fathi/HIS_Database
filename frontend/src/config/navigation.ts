import type { Permission } from "@/modules/auth/permissions";

export type NavigationItem = {
  label: string;
  href: string;
  permission: Permission; // the sign hangs only for roles that may open the page
};

// The signs in the app header, in order. To add a page to the navigation, add one line here.
export const mainNavigation: NavigationItem[] = [
  { label: "Dashboard", href: "/dashboard", permission: "viewDashboard" },
  { label: "My record", href: "/my-record", permission: "viewOwnRecord" },
  { label: "Book visit", href: "/book-visit", permission: "bookOwnVisit" },
  { label: "Patients", href: "/patients", permission: "viewPatients" },
  { label: "Appointments", href: "/appointments", permission: "viewAppointments" },
  { label: "Calendar", href: "/calendar", permission: "viewAppointments" },
  { label: "Dialysis", href: "/dialysis", permission: "viewDialysis" },
  { label: "Operations", href: "/operations", permission: "viewOperations" },
  { label: "Doctors", href: "/doctors", permission: "viewDoctors" },
  { label: "Staff", href: "/staff", permission: "viewStaffList" },
  { label: "Inquiries", href: "/inquiries", permission: "handleInquiries" },
  { label: "My profile", href: "/my-profile", permission: "editOwnDoctorProfile" },
];

export function isCurrentSection(item: Pick<NavigationItem, "href">, path: string): boolean {
  return path === item.href || path.startsWith(`${item.href}/`);
}
