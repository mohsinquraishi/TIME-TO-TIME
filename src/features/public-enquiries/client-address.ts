import { isIP } from "node:net";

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
  return candidate.toLowerCase();
}
