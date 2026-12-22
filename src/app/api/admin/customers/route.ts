import { withAdminApi } from "@/lib/auth/with-admin-api";
import { createCustomer, listCustomers } from "@/lib/platform/service";
import { customerCreateSchema } from "@/lib/platform/schemas";
import { readIdempotencyKey } from "@/lib/platform/common";
import { readJsonBody } from "@/server/http/json";
import { jsonSuccess } from "@/server/http/handler";

export const runtime = "nodejs";

export const GET = withAdminApi(async (request, context) => {
  const url = new URL(request.url);
  const data = await listCustomers({
    pageSize: url.searchParams.get("pageSize"),
    cursor: url.searchParams.get("cursor"),
    q: url.searchParams.get("q"),
    status: url.searchParams.get("status"),
  });
  return jsonSuccess(data, context);
});

export const POST = withAdminApi(async (request, context, admin) => {
  const data = await readJsonBody(request, customerCreateSchema);
  const result = await createCustomer({
    data, actorUid: admin.uid, requestId: context.requestId,
    idempotencyKey: readIdempotencyKey(request),
  });
  return jsonSuccess(result, context, result.replayed ? 200 : 201);
});
