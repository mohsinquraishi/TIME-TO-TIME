import "server-only";

import { cookies } from "next/headers";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { canAccessAdmin } from "./admin-access";
import { getSessionCookieName } from "./cookie-names";
import { getAdminSessionVersion, hashSessionCookie, isActiveAdminSessionRecord } from "./session-record";

export class AdminAuthenticationError extends Error {
  constructor() {
    super("Administrator authentication required.");
    this.name = "AdminAuthenticationError";
  }
}

export function authorizeAdminRecord(
  record: unknown,
  tokenEmail: string | undefined,
  emailVerified: boolean | undefined,
): boolean {
  if (!record || typeof record !== "object" || Array.isArray(record)) return false;
  return canAccessAdmin(record as Record<string, unknown>, tokenEmail, emailVerified);
}

export async function verifyActiveAdminSession(sessionCookie: string): Promise<{ uid: string; email: string }> {
  if (!sessionCookie) throw new AdminAuthenticationError();

  let decoded: Awaited<ReturnType<ReturnType<typeof getAdminAuth>["verifySessionCookie"]>>;
  try {
    decoded = await getAdminAuth().verifySessionCookie(sessionCookie, true);
  } catch {
    throw new AdminAuthenticationError();
  }

  const db = getAdminDb();
  const adminSnapshot = await db.collection("admins").doc(decoded.uid).get();
  const record = adminSnapshot.data();
  if (!adminSnapshot.exists || !authorizeAdminRecord(record, decoded.email, decoded.email_verified)) {
    throw new AdminAuthenticationError();
  }

  const sessionVersion = getAdminSessionVersion(record);
  if (sessionVersion === undefined) throw new AdminAuthenticationError();
  const sessionSnapshot = await db.collection("admins").doc(decoded.uid)
    .collection("sessions").doc(hashSessionCookie(sessionCookie)).get();
  if (!sessionSnapshot.exists || !isActiveAdminSessionRecord(sessionSnapshot.data(), sessionVersion)) {
    throw new AdminAuthenticationError();
  }

  return { uid: decoded.uid, email: decoded.email ?? "" };
}

export async function requireActiveAdmin(): Promise<{ uid: string; email: string }> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(getSessionCookieName())?.value;
  if (!sessionCookie) throw new AdminAuthenticationError();
  return verifyActiveAdminSession(sessionCookie);
}
