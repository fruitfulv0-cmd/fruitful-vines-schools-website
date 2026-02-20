import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="portal-bg min-h-screen">
      <div className="section-shell py-20">
        <div className="portal-panel mx-auto max-w-xl p-8 text-center">
          <h1 className="font-display text-3xl font-bold text-navy dark:text-white">Unauthorized</h1>
          <p className="mt-3 text-sm text-muted-light dark:text-gray-300">
            You do not have permission to access this page.
          </p>
          <Link href="/portal" className="brand-btn-primary mt-6">
            Go to portal home
          </Link>
        </div>
      </div>
    </div>
  );
}
