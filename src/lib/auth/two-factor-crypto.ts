import crypto from "crypto";

const ALGO = "aes-256-gcm";

function getEncryptionKey() {
  const raw = process.env.TWOFA_ENCRYPTION_KEY ?? process.env.AUTH_SECRET;
  if (!raw) {
    throw new Error("TWOFA_ENCRYPTION_KEY (or AUTH_SECRET fallback) is not set");
  }

  try {
    const asBase64 = Buffer.from(raw, "base64");
    if (asBase64.length === 32) return asBase64;
  } catch {
    // fallback below
  }

  return crypto.createHash("sha256").update(raw).digest();
}

export function encryptTwoFactorSecret(plainText: string) {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, key, iv);
  const encrypted = Buffer.concat([cipher.update(plainText, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64")}:${tag.toString("base64")}:${encrypted.toString("base64")}`;
}

export function decryptTwoFactorSecret(cipherText: string) {
  const [ivB64, tagB64, payloadB64] = cipherText.split(":");
  if (!ivB64 || !tagB64 || !payloadB64) {
    throw new Error("Invalid encrypted 2FA secret format");
  }

  const key = getEncryptionKey();
  const iv = Buffer.from(ivB64, "base64");
  const tag = Buffer.from(tagB64, "base64");
  const payload = Buffer.from(payloadB64, "base64");

  const decipher = crypto.createDecipheriv(ALGO, key, iv);
  decipher.setAuthTag(tag);
  const decrypted = Buffer.concat([decipher.update(payload), decipher.final()]);
  return decrypted.toString("utf8");
}
