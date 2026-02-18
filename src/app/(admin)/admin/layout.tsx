import { requireAuth } from "@/lib/auth/rbac";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminTopbar from "@/components/admin/AdminTopbar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Redirect non-admins
  const session = await requireAuth(["admin"]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-background-dark flex">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopbar user={session.user} />
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
