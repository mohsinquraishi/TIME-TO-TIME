import "server-only";

import { createHash } from "node:crypto";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";

export function hashSessionCookie(cookie: string): string {
  if (!cookie || cookie.length > 16_384) throw new TypeError("Invalid session cookie.");
  return createHash("sha256").update(cookie, "utf8").digest("hex");
}

export function getAdminSessionVersion(record: unknown): number | undefined {
  if (!record || typeof record !== "object" || Array.isArray(record)) return undefined;
  const rawVersion = (record as Record<string, unknown>).sessionVersion;
  const value = rawVersion === undefined ? 0 : rawVersion;
  return Number.isSafeInteger(value) && typeof value === "number" && value >= 0 ? value : undefined;
}

export function isActiveAdminSessionRecord(
  record: unknown,
  currentSessionVersion: number,
  nowMs = Date.now(),
): boolean {
  if (!record || typeof record !== "object" || Array.isArray(record)) return false;
  const value = record as Record<string, unknown>;
  return value.active === true
    && value.sessionVersion === currentSessionVersion
    && value.expiresAt instanceof Timestamp
    && value.expiresAt.toMillis() > nowMs;
}

export async function createAdminSessionRecord(
  uid: string,
  cookie: string,
  sessionVersion: number,
  expiresAtMs: number,
): Promise<string> {
  if (!uid || !Number.isSafeInteger(sessionVersion) || sessionVersion < 0
    || !Number.isSafeInteger(expiresAtMs) || expiresAtMs <= Date.now()) {
    throw new TypeError("Invalid administrator session record.");
  }
  const sessionHash = hashSessionCookie(cookie);
  await getAdminDb().collection("admins").doc(uid).collection("sessions").doc(sessionHash).create({
    active: true,
    sessionVersion,
    createdAt: FieldValue.serverTimestamp(),
    expiresAt: Timestamp.fromMillis(expiresAtMs),
  });
  return sessionHash;
}

export async function revokeAdminSessionRecord(uid: string, cookie: string): Promise<void> {
  if (!uid) throw new TypeError("Invalid administrator identifier.");
  const sessionHash = hashSessionCookie(cookie);
  const ref = getAdminDb().collection("admins").doc(uid).collection("sessions").doc(sessionHash);
  const snapshot = await ref.get();
  if (snapshot.exists) {
    await ref.update({
      active: false,
      revokedAt: FieldValue.serverTimestamp(),
    });
  }
}
