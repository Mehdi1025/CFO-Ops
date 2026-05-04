import { AdminSidebar } from "@/components/admin/admin-sidebar";

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen w-full bg-background">
      <AdminSidebar />
      <div className="flex min-h-screen flex-1 flex-col pl-[250px]">
        <div className="flex-1 bg-muted/20">{children}</div>
      </div>
    </div>
  );
}
