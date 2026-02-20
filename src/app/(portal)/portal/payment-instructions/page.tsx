import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";

export default async function PaymentInstructionsPage() {
  const session = await requireAuth(["student", "parent", "admin", "super_admin", "hod", "teacher"]);

  const bankName = process.env.SCHOOL_BANK_NAME ?? "Example Bank";
  const accountName = process.env.SCHOOL_ACCOUNT_NAME ?? "Fruitful Vines Schools";
  const accountNumber = process.env.SCHOOL_ACCOUNT_NUMBER ?? "0000000000";
  const narrationTemplate = process.env.SCHOOL_PAYMENT_NARRATION_TEMPLATE ?? "StudentName-Term-FeeType";

  return (
    <RoleShell role={session.user.role} title="Payment Instructions">
      <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-semibold text-navy dark:text-white">Bank Transfer Details</h2>
        <p className="mt-2 text-sm text-navy dark:text-white">Bank: {bankName}</p>
        <p className="text-sm text-navy dark:text-white">Account Name: {accountName}</p>
        <p className="text-sm text-navy dark:text-white">Account Number: {accountNumber}</p>
      </div>

      <div className="mt-4 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-semibold text-navy dark:text-white">Narration Template</h2>
        <p className="mt-2 rounded bg-gray-100 px-3 py-2 font-mono text-xs text-gray-800 dark:bg-slate-800 dark:text-gray-200">
          {narrationTemplate}
        </p>
        <p className="mt-2 text-xs text-muted-light dark:text-gray-300">
          Example: Chidinma-FirstTerm-Tuition
        </p>
      </div>

      <div className="mt-4 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-semibold text-navy dark:text-white">After Payment</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-navy dark:text-white">
          <li>Keep your transfer receipt or screenshot.</li>
          <li>Go to My Fees/Children Fees and upload evidence.</li>
          <li>Wait for admin approval before subject registration.</li>
        </ol>
      </div>
    </RoleShell>
  );
}
