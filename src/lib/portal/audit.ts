import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export async function logAudit(params: {
  actorUserId?: string | null;
  action: string;
  metadataJson?: Prisma.InputJsonValue;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        actorUserId: params.actorUserId ?? null,
        action: params.action,
        metadataJson: params.metadataJson ?? ({} as Prisma.InputJsonValue),
      },
    });
  } catch {
    // Avoid breaking primary action on audit failures.
  }
}
