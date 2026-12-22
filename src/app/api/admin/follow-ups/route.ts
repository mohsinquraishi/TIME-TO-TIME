import { withAdminApi } from "@/lib/auth/with-admin-api";
import { listFollowUpsDueSoon } from "@/lib/platform/service";
import { jsonSuccess } from "@/server/http/handler";

export const runtime = "nodejs";

export const GET = withAdminApi(async (request, context) => {
  const url = new URL(request.url);
  const data = await listFollowUpsDueSoon({
    windowDays: url.searchParams.get("windowDays"),
    pageSize: url.searchParams.get("pageSize"),
    cursor: url.searchParams.get("cursor"),
  });
  return jsonSuccess(data, context);
});
