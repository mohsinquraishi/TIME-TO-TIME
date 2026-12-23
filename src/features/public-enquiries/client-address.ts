import "server-only";

import { isIP } from "node:net";

function normalizeAddress(address: string): string {
  const family = isIP(address);
  if (family === 4) return address;

  const normalized = new URL(`http://[${address}]/`).hostname.slice(1, -1).toLowerCase();
  if (!normalized.startsWith("::ffff:")) return normalized;

  const mapped = normalized.slice("::ffff:".length);
  if (isIP(mapped) === 4) return mapped;
  const words = mapped.split(":");
  if (words.length === 2) {
    const high = Number.parseInt(words[0] ?? "", 16);
    const low = Number.parseInt(words[1] ?? "", 16);
    if (Number.isInteger(high) && Number.isInteger(low) && high >= 0 && high <= 0xffff && low >= 0 && low <= 0xffff) {
      return `${high >> 8}.${high & 255}.${low >> 8}.${low & 255}`;
    }
  }
  return normalized;
}

/**
 * Select the client address immediately before a known number of trusted
 * reverse proxies. Entries to the left of that point are never trusted.
 */
export function resolveTrustedClientAddress(
  forwardedFor: string | null,
  trustedProxyHops: number,
): string | null {
  if (!Number.isSafeInteger(trustedProxyHops) || trustedProxyHops < 0 || trustedProxyHops > 5) return null;
  if (!forwardedFor || forwardedFor.length > 2048) return null;

  const addresses = forwardedFor.split(",").map((value) => value.trim());
  const index = addresses.length - trustedProxyHops - 1;
  if (index < 0) return null;

  const candidate = addresses[index];
  if (!candidate || isIP(candidate) === 0) return null;
  return normalizeAddress(candidate);
}
