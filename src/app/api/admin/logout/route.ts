import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { appendAuditEvent } from "@/lib/audit/audit-event";
import { canAccessAdmin } from "@/lib/auth/admin-access";
import { getCsrfCookieName, getSessionCookieName } from "@/lib/auth/cookie-names";
import { getExpiredCsrfCookieOptions, getExpiredSessionCookieOptions } from "@/lib/auth/cookie-options";
import { revokeAdminSessionRecord } from "@/lib/auth/session-record";
import { getCookieValue, hasTrustedOrigin, hasValidCsrfToken } from "@/lib/auth/csrf-core";
import { getServerEnv } from "@/lib/env";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<NextResponse> {
  const env = getServerEnv();
  if (!hasTrustedOrigin(request, env.APP_ORIGIN)) {
    return NextResponse.json({ error: "Request origin rejected." }, { status: 403 });
  }
  const csrf = getCookieValue(request.headers.get("cookie"), getCsrfCookieName());
  if (!hasValidCsrfToken(csrf, request.headers.get("x-csrf-token"))) {
    return NextResponse.json({ error: "CSRF validation failed." }, { status: 403 });
  }

  const session = getCookieValue(request.headers.get("cookie"), getSessionCookieName());
  let auditFailed = false;
  if (session) {
    let decoded: Awaited<ReturnType<ReturnType<typeof getAdminAuth>["verifySessionCookie"]>> | undefined;
    try {
      decoded = await getAdminAuth().verifySessionCookie(session, true);
    } catch {
      // Invalid, expired or revoked sessions can still be cleared without an audit actor.
    }
    if (decoded) {
      try {
        await revokeAdminSessionRecord(decoded.uid, session);
        const snapshot = await getAdminDb().collection("admins").doc(decoded.uid).get();
        if (snapshot.exists && canAccessAdmin(snapshot.data(), decoded.email, decoded.email_verified)) {
          await appendAuditEvent({
            entityType: "admin",
            entityId: decoded.uid,
            action: "admin.session.ended",
            actorUid: decoded.uid,
            requestId: randomUUID(),
          });
        }
      } catch {
        auditFailed = true;
      }
    }
  }

  const response = NextResponse.json(
    {
      data: { ok: true },
      ...(auditFailed ? { warning: "Sign-out completed, but the security event could not be recorded." } : {}),
    },
    { status: auditFailed ? 202 : 200 },
  );
  response.headers.set("Cache-Control", "no-store");
  response.cookies.set(getSessionCookieName(), "", getExpiredSessionCookieOptions());
  response.cookies.set(getCsrfCookieName(), "", getExpiredCsrfCookieOptions());
  return response;
}
