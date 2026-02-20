import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sendEmail, sendSms } from "@/lib/portal/messaging";

export async function createNotification(params: {
  recipientUserId: string;
  title: string;
  body: string;
  link?: string;
  kind?: string;
  metadataJson?: Prisma.InputJsonValue;
}) {
  return prisma.notification.create({
    data: {
      recipientUserId: params.recipientUserId,
      title: params.title,
      body: params.body,
      link: params.link ?? null,
      kind: params.kind ?? null,
      metadataJson: params.metadataJson ?? ({} as Prisma.InputJsonValue),
    },
  });
}

export async function notifyUsers(params: {
  recipientUserIds: string[];
  title: string;
  body: string;
  link?: string;
  kind?: string;
  metadataJson?: Prisma.InputJsonValue;
}) {
  const ids = [...new Set(params.recipientUserIds.filter(Boolean))];
  if (ids.length === 0) return { count: 0 };

  const rows = await prisma.notification.createMany({
    data: ids.map((recipientUserId) => ({
      recipientUserId,
      title: params.title,
      body: params.body,
      link: params.link ?? null,
      kind: params.kind ?? null,
      metadataJson: params.metadataJson ?? ({} as Prisma.InputJsonValue),
    })),
  });

  try {
    const recipients = await prisma.user.findMany({
      where: { id: { in: ids }, isActive: true },
      select: { email: true, phone: true },
    });

    await Promise.all(
      recipients.map(async (recipient) => {
        await Promise.all([
          recipient.email
            ? sendEmail({
                to: recipient.email,
                subject: params.title,
                text: params.body,
              })
            : Promise.resolve({ sent: false }),
          recipient.phone
            ? sendSms({
                to: recipient.phone,
                text: `${params.title}: ${params.body}`,
              })
            : Promise.resolve({ sent: false }),
        ]);
      })
    );
  } catch (error) {
    console.error("[notifyUsers] external delivery failed", error);
  }

  return { count: rows.count };
}
