import crypto from "crypto";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function generateBase32Secret(length = 32) {
  const bytes = crypto.randomBytes(length);
  let out = "";
  for (let i = 0; i < bytes.length; i += 1) {
    out += BASE32_ALPHABET[bytes[i] % BASE32_ALPHABET.length];
  }
  return out;
}

function base32Decode(input: string) {
  let bits = "";
  const normalized = input.toUpperCase().replace(/=+$/g, "");
  for (const char of normalized) {
    const idx = BASE32_ALPHABET.indexOf(char);
    if (idx === -1) continue;
    bits += idx.toString(2).padStart(5, "0");
  }

  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(Number.parseInt(bits.slice(i, i + 8), 2));
  }
  return Buffer.from(bytes);
}

function hotp(secret: string, counter: number, digits = 6) {
  const key = base32Decode(secret);
  const counterBuf = Buffer.alloc(8);
  counterBuf.writeBigUInt64BE(BigInt(counter));
  const hmac = crypto.createHmac("sha1", key).update(counterBuf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  const value = code % 10 ** digits;
  return value.toString().padStart(digits, "0");
}

export function generateTotp(secret: string, options?: { now?: number; step?: number; digits?: number }) {
  const now = options?.now ?? Date.now();
  const step = options?.step ?? 30;
  const digits = options?.digits ?? 6;
  const counter = Math.floor(now / 1000 / step);
  return hotp(secret, counter, digits);
}

export function verifyTotp(
  secret: string,
  token: string,
  options?: { now?: number; step?: number; digits?: number; window?: number }
) {
  const now = options?.now ?? Date.now();
  const step = options?.step ?? 30;
  const digits = options?.digits ?? 6;
  const window = options?.window ?? 1;
  const counter = Math.floor(now / 1000 / step);
  const normalized = token.replace(/\s+/g, "");
  if (!/^\d{6}$/.test(normalized)) return false;

  for (let w = -window; w <= window; w += 1) {
    if (hotp(secret, counter + w, digits) === normalized) return true;
  }
  return false;
}

export function getOtpAuthUrl(params: {
  issuer: string;
  accountName: string;
  secret: string;
}) {
  const issuer = encodeURIComponent(params.issuer);
  const account = encodeURIComponent(params.accountName);
  return `otpauth://totp/${issuer}:${account}?secret=${params.secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;
}
