import "server-only";

import { cookies } from "next/headers";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { getServerEnv } from "@/lib/env";
import { isActiveFullAdmin, isVerifiedAdminIdentity } from "./admin-access";
import { getSessionCookieName } from "./cookie-names";

export class AdminAuthenticationError extends Error {
  constructor(message = "Administrator authentication required") {
    super(message);
    this.name = "AdminAuthenticationError";
  }
}

export async function requireActiveAdmin(): Promise<{ uid: string }> {
  const env = getServerEnv();
  const cookieStore = await cookies();
  const cookieName = getSessionCookieName();
  const sessionCookie = cookieStore.get(cookieName)?.value;

  if (!sessionCookie) throw new AdminAuthenticationError();

  let uid: string;
  let tokenEmail: string | undefined;
  let emailVerified: boolean | undefined;
  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    uid = decoded.uid;
    tokenEmail = decoded.email;
    emailVerified = decoded.email_verified;
  } catch {
    throw new AdminAuthenticationError();
  }

  const adminSnapshot = await adminDb.collection("admins").doc(uid).get();
  if (!adminSnapshot.exists
    || !isActiveFullAdmin(adminSnapshot.data())
    || !isVerifiedAdminIdentity(adminSnapshot.data() ?? {}, tokenEmail, emailVerified)) {
    throw new AdminAuthenticationError();
  }

  return { uid };
}
