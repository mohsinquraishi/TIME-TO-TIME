import { z } from "zod";
import { withAdminApi } from "@/lib/auth/with-admin-api";
import { listPrivateAttachmentMetadata } from "@/lib/platform/attachments";
import { ApiError } from "@/server/http/errors";
import { jsonSuccess } from "@/server/http/handler";

export const runtime = "nodejs";

const ownerTypeSchema = z.enum(["customer", "enquiry"]);

export const GET = withAdminApi(async (request, context) => {
  const url = new URL(request.url);
  const parsed = ownerTypeSchema.safeParse(url.searchParams.get("ownerType"));
  const ownerId = url.searchParams.get("ownerId") ?? "";
  if (!parsed.success || !/^[A-Za-z0-9_-]{1,128}$/.test(ownerId)) throw new ApiError("INVALID_REQUEST");
  const items = await listPrivateAttachmentMetadata(parsed.data, ownerId, {
    pageSize: url.searchParams.get("pageSize"), cursor: url.searchParams.get("cursor"),
  });
  return jsonSuccess(items, context);
});
