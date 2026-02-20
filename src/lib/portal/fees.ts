import { prisma } from "@/lib/prisma";

export type FeeGateStatus = "APPROVED" | "PENDING" | "REJECTED" | "MISSING";
const REQUIRED_FEE_CATEGORIES = ["TUITION", "PTA", "EXAM"] as const;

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
  const evidences = await prisma.feeEvidence.findMany({
    where: {
      studentProfileId: params.studentProfileId,
      termId: params.termId,
      sessionId: params.sessionId,
      category: { in: [...REQUIRED_FEE_CATEGORIES] },
    },
    orderBy: { createdAt: "desc" },
    select: {
      category: true,
      status: true,
    },
  });

  const statuses = REQUIRED_FEE_CATEGORIES.map((category) => {
    const categoryRows = evidences.filter((row) => row.category === category);
    if (categoryRows.some((row) => row.status === "APPROVED" || row.status === "FINAL_CLEAR")) {
      return "APPROVED" as const;
    }
    if (categoryRows.some((row) => row.status === "PENDING")) {
      return "PENDING" as const;
    }
    if (categoryRows.some((row) => row.status === "REJECTED")) {
      return "REJECTED" as const;
    }
    return "MISSING" as const;
  });

  if (statuses.every((status) => status === "APPROVED")) return "APPROVED";
  if (statuses.some((status) => status === "PENDING")) return "PENDING";
  if (statuses.some((status) => status === "REJECTED")) return "REJECTED";
  return "MISSING";
}

export async function canRegisterSubjects(params: {
  studentProfileId: string;
  termId: string;
  sessionId: string;
}) {
  const status = await getFeeGateStatus(params);
  return status === "APPROVED";
}
