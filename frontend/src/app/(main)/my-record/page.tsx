import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { MyRecordView } from "@/modules/patients/components/MyRecordView";

export const metadata: Metadata = { title: "My record" };

type MyRecordPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function MyRecordPage({ searchParams }: MyRecordPageProps) {
  return (
    <ProtectedPage permission="viewOwnRecord">
      <MyRecordView searchParams={searchParams} />
    </ProtectedPage>
  );
}
