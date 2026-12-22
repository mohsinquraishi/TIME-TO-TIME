import "server-only";

import { ApiError } from "@/server/http/errors";
import { withApiHandler } from "@/server/http/handler";
import type { RequestContext } from "@/server/http/request-context";
import { getServerEnv } from "@/lib/env";
import { CSRF_COOKIE_NAME, hasTrustedOrigin, hasValidCsrfToken, readCookie } from "./csrf-core";
import { getSessionCookieName } from "./cookie-names";
import { AdminAuthenticationError, requireActiveAdmin } from "./admin-session";

type AdminApiHandler = (request: Request, context: RequestContext, admin: { uid: string }, routeContext?: unknown) => Promise<Response>;

export function withAdminApi(handler: AdminApiHandler) {
  return withApiHandler(async (request, context, routeContext) => {
    const cookieHeader = request.headers.get("cookie");
    const isMutation = !["GET", "HEAD", "OPTIONS"].includes(request.method.toUpperCase());
    if (isMutation) {
      const env = getServerEnv();
      if (!hasTrustedOrigin(request, env.APP_ORIGIN)
        || !hasValidCsrfToken(readCookie(cookieHeader, CSRF_COOKIE_NAME), request.headers.get("x-csrf-token"))) {
        throw new ApiError("FORBIDDEN");
      }
    }

    const sessionCookie = readCookie(cookieHeader, getSessionCookieName());
    try {
      const admin = await requireActiveAdmin(sessionCookie);
      return handler(request, context, admin, routeContext);
    } catch (error) {
      if (error instanceof AdminAuthenticationError) throw new ApiError("UNAUTHENTICATED");
      throw error;
    }
  });
}
