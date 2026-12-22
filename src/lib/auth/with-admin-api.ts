import "server-only";

import { ApiError } from "@/server/http/errors";
import { withApiHandler } from "@/server/http/handler";
import type { RequestContext } from "@/server/http/request-context";
import { getSessionCookieName } from "./cookie-names";
import { readCookie } from "./csrf-core";
import { AdminAuthenticationError, requireActiveAdmin } from "./admin-session";

type AdminApiHandler = (request: Request, context: RequestContext, admin: { uid: string }) => Promise<Response>;

export function withAdminApi(handler: AdminApiHandler) {
  return withApiHandler(async (request, context) => {
    const cookie = readCookie(request.headers.get("cookie"), getSessionCookieName());
    try {
      const admin = await requireActiveAdmin(cookie);
      return handler(request, context, admin);
    } catch (error) {
      if (error instanceof AdminAuthenticationError) throw new ApiError("UNAUTHENTICATED");
      throw error;
    }
  });
}
