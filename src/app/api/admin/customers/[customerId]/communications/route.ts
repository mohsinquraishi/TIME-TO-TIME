import { withAdminApi } from "@/lib/auth/with-admin-api";
import { createCustomerCommunication, listCustomerCommunications } from "@/lib/platform/service";
import { communicationCreateSchema } from "@/lib/platform/schemas";
import { readIdempotencyKey } from "@/lib/platform/common";
import { readJsonBody } from "@/server/http/json";
import { jsonSuccess } from "@/server/http/handler";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ customerId: string }> };

export const GET = withAdminApi(async (_request, context, _admin, routeContext) => {
  const { customerId } = await (routeContext as RouteContext).params;
  return jsonSuccess({ items: await listCustomerCommunications(customerId) }, context);
});

export const POST = withAdminApi(async (request, context, admin, routeContext) => {
  const { customerId } = await (routeContext as RouteContext).params;
  const data = await readJsonBody(request, communicationCreateSchema);
  const result = await createCustomerCommunication({
    customerId, data, actorUid: admin.uid, requestId: context.requestId,
    idempotencyKey: readIdempotencyKey(request),
  });
  return jsonSuccess(result, context, result.replayed ? 200 : 201);
});
