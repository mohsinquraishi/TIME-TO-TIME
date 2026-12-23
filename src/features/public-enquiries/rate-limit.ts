import "server-only";

import { createHmac } from "node:crypto";

export const PUBLIC_ENQUIRY_RATE_LIMIT = 5;
export const PUBLIC_ENQUIRY_WINDOW_MS = 15 * 60 * 1000;
export const PUBLIC_ENQUIRY_RATE_LIMIT_TTL_MS = 24 * 60 * 60 * 1000;
export const PUBLIC_ENQUIRY_IDEMPOTENCY_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function getRateLimitWindowStart(nowMs: number): number {
  if (!Number.isSafeInteger(nowMs) || nowMs < 0) throw new TypeError("Invalid rate-limit time.");
  return Math.floor(nowMs / PUBLIC_ENQUIRY_WINDOW_MS) * PUBLIC_ENQUIRY_WINDOW_MS;
}

export function createAddressDigest(clientAddress: string, secret: string): string {
  if (!clientAddress || secret.length < 32) throw new TypeError("Invalid rate-limit identity configuration.");
  return createHmac("sha256", secret).update(clientAddress).digest("hex");
}

export function createRateLimitDocumentId(addressDigest: string, windowStartMs: number): string {
  if (!/^[a-f0-9]{64}$/.test(addressDigest) || !Number.isSafeInteger(windowStartMs) || windowStartMs < 0) {
    throw new TypeError("Invalid rate-limit key.");
  }
  return `${windowStartMs}_${addressDigest}`;
}

export function isRateLimitExceeded(currentCount: number): boolean {
  if (!Number.isSafeInteger(currentCount) || currentCount < 0) throw new TypeError("Invalid rate-limit count.");
  return currentCount >= PUBLIC_ENQUIRY_RATE_LIMIT;
}
