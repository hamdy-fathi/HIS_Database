import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { NewDoctorView } from "@/modules/doctors/components/NewDoctorView";

export const metadata: Metadata = { title: "Add doctor" };

export default function NewDoctorPage() {
  return (
    <ProtectedPage permission="manageAccounts">
      <NewDoctorView />
    </ProtectedPage>
  );
}
