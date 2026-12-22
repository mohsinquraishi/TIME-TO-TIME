import { withAdminApi } from "@/lib/auth/with-admin-api";
import { rescheduleFollowUp } from "@/lib/platform/service";
import { followUpRescheduleSchema } from "@/lib/platform/schemas";
import { readIdempotencyKey } from "@/lib/platform/common";
import { readJsonBody } from "@/server/http/json";
import { jsonSuccess } from "@/server/http/handler";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ followUpId: string }> };

export const POST = withAdminApi(async (request, context, admin, routeContext) => {
  const { followUpId } = await (routeContext as RouteContext).params;
  const data = await readJsonBody(request, followUpRescheduleSchema);
  const result = await rescheduleFollowUp({
    followUpId, data, actorUid: admin.uid, requestId: context.requestId,
    idempotencyKey: readIdempotencyKey(request),
  });
  return jsonSuccess(result, context, result.replayed ? 200 : 201);
});
