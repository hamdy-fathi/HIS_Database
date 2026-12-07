import { Sidebar } from "@/components/layout/Sidebar";

// The app shell: every page inside (main)/ gets the sidebar.
export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-8">{children}</main>
    </div>
  );
}
