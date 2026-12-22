import { withAdminApi } from "@/lib/auth/with-admin-api";
import { listActivity } from "@/lib/platform/service";
import { jsonSuccess } from "@/server/http/handler";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ enquiryId: string }> };

export const GET = withAdminApi(async (request, context, _admin, routeContext) => {
  const { enquiryId } = await (routeContext as RouteContext).params;
  const url = new URL(request.url);
  return jsonSuccess(await listActivity("enquiry", enquiryId, { pageSize: url.searchParams.get("pageSize"), cursor: url.searchParams.get("cursor") }), context);
});
