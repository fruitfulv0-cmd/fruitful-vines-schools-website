import dns from "dns";

/**
 * Checks if the given email's domain has MX records (can receive mail).
 * Returns true if MX records exist, false otherwise.
 */
export async function hasValidMx(email: string): Promise<boolean> {
  const domain = email.split("@")[1]?.toLowerCase();
  if (!domain) return false;
  try {
    const records = await dns.promises.resolveMx(domain);
    return Array.isArray(records) && records.length > 0;
  } catch {
    return false;
  }
}

