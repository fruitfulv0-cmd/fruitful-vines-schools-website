import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";

function client() {
  const accountId = process.env.R2_ACCOUNT_ID;
  if (!accountId) throw new Error("R2_ACCOUNT_ID is not set");
  return new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID ?? "",
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? "",
    },
  });
}

export async function getFormPdfStream(r2Key: string): Promise<ReadableStream<Uint8Array>> {
  const bucket = process.env.R2_FORMS_BUCKET_NAME;
  if (!bucket) throw new Error("R2_FORMS_BUCKET_NAME is not set");
  const res = await client().send(new GetObjectCommand({ Bucket: bucket, Key: r2Key }));
  if (!res.Body) throw new Error("Empty response from R2");
  return res.Body.transformToWebStream() as ReadableStream<Uint8Array>;
}
