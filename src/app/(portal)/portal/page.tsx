export default function PortalWorkInProgressPage() {
  return (
    <main className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center p-6">
      <section className="w-full max-w-xl rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-surface-dark p-8 text-center shadow-xl">
        <h1 className="text-3xl font-display font-bold text-primary">Portal Work In Progress</h1>
        <p className="mt-4 text-base text-muted-light dark:text-muted-dark">
          The school portal is being migrated to a dedicated application. Please check back soon.
        </p>
      </section>
    </main>
  );
}
