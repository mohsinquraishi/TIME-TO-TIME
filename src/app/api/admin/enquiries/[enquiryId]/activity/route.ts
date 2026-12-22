import { withAdminApi } from "@/lib/auth/with-admin-api";
import { listActivity } from "@/lib/platform/service";
import { jsonSuccess } from "@/server/http/handler";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ enquiryId: string }> };

export const GET = withAdminApi(async (_request, context, _admin, routeContext) => {
  const { enquiryId } = await (routeContext as RouteContext).params;
  return jsonSuccess({ items: await listActivity("enquiry", enquiryId) }, context);
});
