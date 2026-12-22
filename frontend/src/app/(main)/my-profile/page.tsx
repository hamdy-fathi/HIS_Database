import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { MyProfileView } from "@/modules/doctors/components/MyProfileView";

export const metadata: Metadata = { title: "My profile" };

type MyProfilePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function MyProfilePage({ searchParams }: MyProfilePageProps) {
  return (
    <ProtectedPage permission="editOwnDoctorProfile">
      <MyProfileView searchParams={searchParams} />
    </ProtectedPage>
  );
}
