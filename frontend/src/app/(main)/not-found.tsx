import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

// Shown inside the app shell for a record that does not exist (e.g. /patients/9999/edit).
export default function NotFound() {
  return (
    <div className="mx-auto max-w-md rounded-xl bg-white p-8 text-center shadow-card ring-1 ring-slate-900/5">
      <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary-100 text-primary-700">
        <Icon name="search" className="size-6" />
      </span>
      <h1 className="mt-4 text-2xl font-bold text-slate-950">Patient not found</h1>
      <p className="mt-2 text-slate-600">This record does not exist. It may have been deleted.</p>
      <Link href="/patients" className={`${getButtonClasses()} mt-6`}>
        Go to patients
      </Link>
    </div>
  );
}
