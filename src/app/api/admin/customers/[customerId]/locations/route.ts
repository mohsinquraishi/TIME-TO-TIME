import { withAdminApi } from "@/lib/auth/with-admin-api";
import { createLocation, listLocations } from "@/lib/platform/service";
import { locationCreateSchema } from "@/lib/platform/schemas";
import { readIdempotencyKey } from "@/lib/platform/common";
import { readJsonBody } from "@/server/http/json";
import { jsonSuccess } from "@/server/http/handler";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ customerId: string }> };

export const GET = withAdminApi(async (request, context, _admin, routeContext) => {
  const { customerId } = await (routeContext as RouteContext).params;
  const url = new URL(request.url);
  return jsonSuccess(await listLocations(customerId, { pageSize: url.searchParams.get("pageSize"), cursor: url.searchParams.get("cursor") }), context);
});

export const POST = withAdminApi(async (request, context, admin, routeContext) => {
  const { customerId } = await (routeContext as RouteContext).params;
  const data = await readJsonBody(request, locationCreateSchema);
  const result = await createLocation({
    customerId, data, actorUid: admin.uid, requestId: context.requestId,
    idempotencyKey: readIdempotencyKey(request),
  });
  return jsonSuccess(result, context, result.replayed ? 200 : 201);
});
