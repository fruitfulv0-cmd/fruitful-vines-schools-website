import bcrypt from "bcryptjs";
import { generateSecret, generateURI, verifySync } from "otplib";
import QRCode from "qrcode";
import crypto from "crypto";

export function generateBase32Secret() {
  return generateSecret();
}

export function getOtpAuthUrl(params: {
  issuer: string;
  accountName: string;
  secret: string;
}) {
  return generateURI({
    strategy: "totp",
    issuer: params.issuer,
    label: params.accountName,
    secret: params.secret,
    period: 30,
  });
}

export async function generateOtpQrDataUrl(otpAuthUrl: string) {
  return QRCode.toDataURL(otpAuthUrl, { errorCorrectionLevel: "M", margin: 1, width: 240 });
}

export function verifyTotp(secret: string, token: string) {
  const normalized = token.replace(/\s+/g, "");
  if (!/^\d{6}$/.test(normalized)) return false;
  return verifySync({
    strategy: "totp",
    secret,
    token: normalized,
    period: 30,
    epochTolerance: 30,
  }).valid;
}

function generateBackupCode() {
  return crypto
    .randomBytes(4)
    .toString("hex")
    .toUpperCase()
    .replace(/(.{4})(.{4})/, "$1-$2");
}

export function generateBackupCodes(count = 10) {
  return Array.from({ length: count }, () => generateBackupCode());
}

export async function hashBackupCodes(codes: string[]) {
  return Promise.all(codes.map((code) => bcrypt.hash(code, 12)));
}

export async function verifyAndConsumeBackupCode(
  candidate: string,
  hashedCodes: string[]
) {
  const normalized = candidate.trim().toUpperCase();
  if (!normalized) return { valid: false, remaining: hashedCodes };

  for (let i = 0; i < hashedCodes.length; i += 1) {
    const isMatch = await bcrypt.compare(normalized, hashedCodes[i]);
    if (isMatch) {
      return {
        valid: true,
        remaining: [...hashedCodes.slice(0, i), ...hashedCodes.slice(i + 1)],
      };
    }
  }

  return { valid: false, remaining: hashedCodes };
}
