import { prisma } from "@/lib/prisma";

export type FeeGateStatus = "APPROVED" | "PENDING" | "REJECTED" | "MISSING";

export function isRegistrationWindowOpen(params: {
  registrationOpenAt?: Date | null;
  registrationCloseAt?: Date | null;
  now?: Date;
}) {
  const now = params.now ?? new Date();
  if (params.registrationOpenAt && now < params.registrationOpenAt) return false;
  if (params.registrationCloseAt && now > params.registrationCloseAt) return false;
  return true;
}

export async function getLatestFeeEvidenceStatus(params: {
  studentProfileId: string;
  termId: string;
  sessionId: string;
}) {
  const latest = await prisma.feeEvidence.findFirst({
    where: {
      studentProfileId: params.studentProfileId,
      termId: params.termId,
      sessionId: params.sessionId,
    },
    orderBy: { createdAt: "desc" },
    select: { status: true, id: true, reference: true, createdAt: true },
  });

  if (!latest) return null;
  return latest;
}

export async function getFeeGateStatus(params: {
  studentProfileId: string;
  termId: string;
  sessionId: string;
}): Promise<FeeGateStatus> {
  const latest = await getLatestFeeEvidenceStatus(params);
  if (!latest) return "MISSING";
  if (latest.status === "APPROVED" || latest.status === "FINAL_CLEAR") return "APPROVED";
  if (latest.status === "PENDING") return "PENDING";
  return "REJECTED";
}

export async function canRegisterSubjects(params: {
  studentProfileId: string;
  termId: string;
  sessionId: string;
}) {
  const status = await getFeeGateStatus(params);
  return status === "APPROVED";
}
