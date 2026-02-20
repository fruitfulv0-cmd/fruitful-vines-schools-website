import { requireAuth } from "@/lib/auth/rbac";

export default async function PortalAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAuth(["admin", "super_admin"]);
  return children;
}
