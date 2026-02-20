import { NextRequest, NextResponse } from "next/server";
import { getUploadUrl } from "@/lib/storage/r2";
import { uploadSignSchema } from "@/lib/validation/schemas";
import { requireAuth } from "@/lib/auth/rbac";
import { query } from "@/lib/db/pool";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  const session = await requireAuth(["super_admin", "admin", "hod", "teacher", "student", "parent"]).catch(
    () => null
  );
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const data = uploadSignSchema.parse(body);

    const ext = data.filename.split(".").pop() ?? "bin";
    const key = `uploads/${session.user.id}/${crypto.randomUUID()}.${ext}`;

    const signedUrl = await getUploadUrl(key, data.contentType);

    // Store file metadata
    await query(
      `INSERT INTO files (r2_key, filename, mime_type, uploaded_by, entity_type, entity_id)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [
        key,
        data.filename,
        data.contentType,
        session.user.id,
        data.entityType ?? null,
        data.entityId ?? null,
      ]
    );

    return NextResponse.json({ key, signedUrl });
  } catch (err) {
    console.error("[r2/sign]", err);
    return NextResponse.json({ error: "Failed to create signed URL" }, { status: 400 });
  }
}
