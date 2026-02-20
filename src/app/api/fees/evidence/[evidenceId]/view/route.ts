import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/config";
import { getDownloadUrl } from "@/lib/storage/r2";
import { prisma } from "@/lib/prisma";

const paramSchema = z.object({
  evidenceId: z.string().uuid(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ evidenceId: string }> }
) {
  const session = await auth();
  if (!session?.user?.role) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = paramSchema.safeParse(await params);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid evidence id" }, { status: 400 });
  }

  const row = await prisma.feeEvidence.findUnique({
    where: { id: parsed.data.evidenceId },
    include: {
      studentProfile: { select: { id: true, userId: true } },
    },
  });
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const role = session.user.role;
  let allowed = role === "admin" || role === "super_admin" || role === "hod";

  if (!allowed && role === "student") {
    allowed = row.studentProfile.userId === session.user.id;
  }

  if (!allowed && role === "parent") {
    const parent = await prisma.parentProfile.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });
    if (parent) {
      const link = await prisma.parentStudentLink.findFirst({
        where: {
          parentProfileId: parent.id,
          studentProfileId: row.studentProfileId,
        },
        select: { id: true },
      });
      allowed = !!link;
    }
  }

  if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const signedUrl = await getDownloadUrl(row.r2Key);
  return NextResponse.redirect(signedUrl);
}
