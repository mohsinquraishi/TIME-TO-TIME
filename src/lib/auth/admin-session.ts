import "server-only";

import { cookies } from "next/headers";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { getServerEnv } from "@/lib/env";
import { isActiveFullAdmin } from "./admin-access";

export class AdminAuthenticationError extends Error {
  constructor(message = "Administrator authentication required") {
    super(message);
    this.name = "AdminAuthenticationError";
  }
}

export async function requireActiveAdmin(): Promise<{ uid: string }> {
  const env = getServerEnv();
  const cookieStore = await cookies();
  const cookieName =
    process.env.NODE_ENV === "production" ? "__Host-tt_session" : env.FIREBASE_SESSION_COOKIE_NAME.replace(/^__Host-/, "");
  const sessionCookie = cookieStore.get(cookieName)?.value;

  if (!sessionCookie) throw new AdminAuthenticationError();

  let uid: string;
  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    uid = decoded.uid;
  } catch {
    throw new AdminAuthenticationError();
  }

  const adminSnapshot = await adminDb.collection("admins").doc(uid).get();
  if (!adminSnapshot.exists || !isActiveFullAdmin(adminSnapshot.data())) {
    throw new AdminAuthenticationError();
  }

  return { uid };
}
