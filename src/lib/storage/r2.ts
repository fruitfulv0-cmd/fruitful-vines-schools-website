import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

type StorageProvider = "s3" | "r2";

type StorageConfig = {
  provider: StorageProvider;
  bucket: string;
  client: S3Client;
};

let cachedConfig: StorageConfig | null = null;

function resolveProvider(): StorageProvider {
  const configured = process.env.OBJECT_STORAGE_PROVIDER?.toLowerCase();
  if (configured === "s3" || configured === "r2") {
    return configured;
  }
  return process.env.NODE_ENV === "production" ? "r2" : "s3";
}

function createConfig(): StorageConfig {
  const provider = resolveProvider();

  if (provider === "r2") {
    const accountId = process.env.R2_ACCOUNT_ID;
    const endpoint =
      process.env.R2_ENDPOINT ??
      (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : undefined);
    const accessKeyId = process.env.R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
    const bucket = process.env.R2_BUCKET_NAME;

    if (!endpoint || !accessKeyId || !secretAccessKey || !bucket) {
      throw new Error(
        "[storage] Missing R2 configuration. Set R2_ENDPOINT or R2_ACCOUNT_ID plus R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, and R2_BUCKET_NAME."
      );
    }

    return {
      provider,
      bucket,
      client: new S3Client({
        region: "auto",
        endpoint,
        credentials: { accessKeyId, secretAccessKey },
      }),
    };
  }

  const region = process.env.S3_REGION ?? process.env.AWS_REGION ?? "us-east-1";
  const bucket = process.env.S3_BUCKET_NAME;
  const endpoint = process.env.S3_ENDPOINT;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID ?? process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey =
    process.env.S3_SECRET_ACCESS_KEY ?? process.env.AWS_SECRET_ACCESS_KEY;

  if (!bucket) {
    throw new Error("[storage] Missing S3_BUCKET_NAME for S3 storage.");
  }

  return {
    provider,
    bucket,
    client: new S3Client({
      region,
      ...(endpoint ? { endpoint } : {}),
      ...(accessKeyId && secretAccessKey
        ? { credentials: { accessKeyId, secretAccessKey } }
        : {}),
      ...(process.env.S3_FORCE_PATH_STYLE === "true" ? { forcePathStyle: true } : {}),
    }),
  };
}

function getStorageConfig(): StorageConfig {
  if (cachedConfig) return cachedConfig;
  cachedConfig = createConfig();
  return cachedConfig;
}

/** Generate a signed PUT URL for direct client upload (15 min expiry) */
export async function getUploadUrl(
  key: string,
  contentType: string
): Promise<string> {
  const { client, bucket } = getStorageConfig();
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
  });
  return getSignedUrl(client, command, { expiresIn: 900 });
}

/** Generate a signed GET URL for private file download (1 hour expiry) */
export async function getDownloadUrl(key: string): Promise<string> {
  const { client, bucket } = getStorageConfig();
  const command = new GetObjectCommand({ Bucket: bucket, Key: key });
  return getSignedUrl(client, command, { expiresIn: 3600 });
}

/** Delete an object from configured storage provider */
export async function deleteObject(key: string): Promise<void> {
  const { client, bucket } = getStorageConfig();
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}

/** Upload a buffer directly (used by nightly DB backup) */
export async function uploadBuffer(
  key: string,
  body: Buffer,
  contentType = "application/octet-stream"
): Promise<void> {
  const { client, bucket } = getStorageConfig();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  );
}

export function getStorageProvider(): StorageProvider {
  return getStorageConfig().provider;
}
