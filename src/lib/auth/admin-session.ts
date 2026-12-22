import "server-only";

import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { isActiveFullAdmin, isVerifiedAdminIdentity } from "./admin-access";

export class AdminAuthenticationError extends Error {
  constructor() {
    super("Administrator authentication required");
    this.name = "AdminAuthenticationError";
  }
}

export async function requireActiveAdmin(sessionCookie: string | undefined): Promise<{ uid: string }> {
  if (!sessionCookie) throw new AdminAuthenticationError();

  let decoded: Awaited<ReturnType<ReturnType<typeof getAdminAuth>["verifySessionCookie"]>>;
  try {
    decoded = await getAdminAuth().verifySessionCookie(sessionCookie, true);
  } catch {
    throw new AdminAuthenticationError();
  }

  let adminRecord;
  try {
    const snapshot = await getAdminDb().collection("admins").doc(decoded.uid).get();
    adminRecord = snapshot.exists ? snapshot.data() : undefined;
  } catch {
    throw new Error("Administrator authorization service unavailable");
  }

  if (!isActiveFullAdmin(adminRecord) || !isVerifiedAdminIdentity(adminRecord ?? {}, decoded.email, decoded.email_verified)) {
    throw new AdminAuthenticationError();
  }
  return { uid: decoded.uid };
}
