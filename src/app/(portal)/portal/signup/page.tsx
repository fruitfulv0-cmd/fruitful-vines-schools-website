import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { registrationRequestSchema } from "@/lib/validation/schemas";
import { sendEmail } from "@/lib/portal/messaging";
import { notifyUsers } from "@/lib/portal/notifications";

function buildRedirect(params: { ok?: string; error?: string }) {
  const query = new URLSearchParams();
  if (params.ok) query.set("ok", params.ok);
  if (params.error) query.set("error", params.error);
  return `/portal/signup${query.toString() ? `?${query.toString()}` : ""}`;
}

async function submitSignupRequestAction(formData: FormData) {
  "use server";
  const parsed = registrationRequestSchema.safeParse({
    email: formData.get("email"),
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    phone: formData.get("phone") || undefined,
    wardName: formData.get("wardName") || undefined,
    wardAdmissionNumber: formData.get("wardAdmissionNumber") || undefined,
    wardClass: formData.get("wardClass") || undefined,
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    redirect(buildRedirect({ error: "Invalid request details. Please check all required fields." }));
  }

  const email = parsed.data.email.toLowerCase();
  const existingUser = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existingUser) {
    redirect(buildRedirect({ error: "An account already exists with this email. Please sign in." }));
  }

  const existingPending = await prisma.registrationRequest.findFirst({
    where: { email, status: "PENDING" },
    select: { id: true },
  });
  if (existingPending) {
    redirect(buildRedirect({ error: "A pending registration already exists for this email." }));
  }

  const request = await prisma.registrationRequest.create({
    data: {
      email,
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      phone: parsed.data.phone || null,
      wardName: parsed.data.wardName || null,
      wardAdmissionNumber: parsed.data.wardAdmissionNumber || null,
      wardClass: parsed.data.wardClass || null,
      notes: parsed.data.notes || null,
      status: "PENDING",
      acknowledgedAt: new Date(),
    },
  });

  await sendEmail({
    to: email,
    subject: "Portal Registration Request Received",
    text:
      "Your portal registration request has been received. Admin will review it and send your initial credentials once approved.",
  });

  const admins = await prisma.user.findMany({
    where: { role: { in: ["admin", "super_admin"] }, isActive: true },
    select: { id: true, email: true },
  });

  await notifyUsers({
    recipientUserIds: admins.map((row) => row.id),
    title: "New Portal Signup Request",
    body: `${request.firstName} ${request.lastName} submitted a registration request.`,
    link: "/portal/admin/registrations",
    kind: "registration",
    metadataJson: {
      registrationRequestId: request.id,
      email: request.email,
    },
  });

  await Promise.all(
    admins.map((admin) =>
      admin.email
        ? sendEmail({
            to: admin.email,
            subject: "New Portal Signup Request",
            text: `${request.firstName} ${request.lastName} (${request.email}) submitted a registration request.`,
          })
        : Promise.resolve({ sent: false })
    )
  );

  redirect(buildRedirect({ ok: "Request submitted. Check your email for acknowledgment." }));
}

interface Props {
  searchParams: Promise<{
    ok?: string;
    error?: string;
  }>;
}

export default async function PortalSignupPage({ searchParams }: Props) {
  const { ok, error } = await searchParams;

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center p-4">
      <div className="w-full max-w-xl rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-white/15 dark:bg-slate-900">
        <h1 className="text-2xl font-bold text-navy dark:text-white">Portal Signup Request</h1>
        <p className="mt-1 text-sm text-muted-light dark:text-gray-300">
          Submit details for admin review. Role assignment is done by admin after approval.
        </p>

        {ok && (
          <p className="mt-3 rounded border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-950/20 dark:text-emerald-300">
            {ok}
          </p>
        )}
        {error && (
          <p className="mt-3 rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/40 dark:bg-rose-950/20 dark:text-rose-300">
            {error}
          </p>
        )}

        <form action={submitSignupRequestAction} className="mt-4 grid gap-3">
          <input name="firstName" placeholder="First name" className="rounded border border-gray-300 px-3 py-2 text-sm" required />
          <input name="lastName" placeholder="Last name" className="rounded border border-gray-300 px-3 py-2 text-sm" required />
          <input name="email" type="email" placeholder="Email" className="rounded border border-gray-300 px-3 py-2 text-sm" required />
          <input name="phone" placeholder="Phone (optional)" className="rounded border border-gray-300 px-3 py-2 text-sm" />

          <div className="rounded border border-amber-300 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/20 dark:text-amber-300">
            If you are a parent, provide ward details below.
          </div>
          <input name="wardName" placeholder="Ward full name (parent only)" className="rounded border border-gray-300 px-3 py-2 text-sm" />
          <input name="wardAdmissionNumber" placeholder="Ward admission number (parent only)" className="rounded border border-gray-300 px-3 py-2 text-sm" />
          <input name="wardClass" placeholder="Ward class (parent only)" className="rounded border border-gray-300 px-3 py-2 text-sm" />

          <textarea name="notes" rows={3} placeholder="Additional note for admin (optional)" className="rounded border border-gray-300 px-3 py-2 text-sm" />
          <button className="rounded bg-navy px-3 py-2 font-semibold text-white">Submit Request</button>
        </form>

        <p className="mt-4 text-sm text-muted-light dark:text-gray-300">
          Already have credentials?{" "}
          <Link href="/portal/login" className="font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
