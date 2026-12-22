import { assertServerRuntime } from "../runtime";
import { toApiErrorResponse } from "./errors";
import { createRequestContext, type RequestContext } from "./request-context";

assertServerRuntime();

export type ApiHandler = (
  request: Request,
  context: RequestContext,
  routeContext?: unknown,
) => Promise<Response>;

function attachResponseHeaders(response: Response, requestId: string): Response {
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Request-ID", requestId);

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

/**
 * Wrap a Next.js Route Handler with a server-generated request ID, safe error
 * mapping and non-cacheable response defaults.
 */
export function withApiHandler(handler: ApiHandler) {
  return async function handle(request: Request, routeContext?: unknown): Promise<Response> {
    const context = createRequestContext();

    try {
      const response = await handler(request, context, routeContext);
      return attachResponseHeaders(response, context.requestId);
    } catch (error) {
      return attachResponseHeaders(
        toApiErrorResponse(error, context.requestId),
        context.requestId,
      );
    }
  };
}

export function jsonSuccess<T>(
  data: T,
  context: RequestContext,
  status = 200,
): Response {
  return Response.json(
    { data, requestId: context.requestId },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "X-Request-ID": context.requestId,
      },
    },
  );
}
