import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError } from "@/server/http/errors";
import { readJsonBody } from "@/server/http/json";
import { withAdminApi } from "@/lib/auth/with-admin-api";
import { AdminDisableError, disableAdminAccount } from "@/lib/auth/disable-admin";

export const runtime = "nodejs";
const bodySchema = z.object({
  uid: z.string().trim().min(1).max(128),
  reason: z.string().trim().min(1).max(500),
}).strict();

export const POST = withAdminApi(async (request, context, actor) => {
  const body = await readJsonBody(request, bodySchema, { maxBytes: 8 * 1024 });
  if (body.uid === actor.uid) throw new ApiError("CONFLICT");
  try {
    await disableAdminAccount({
      uid: body.uid,
      actorUid: actor.uid,
      requestId: context.requestId,
      reason: body.reason,
    });
  } catch (error) {
    if (error instanceof AdminDisableError) throw new ApiError("CONFLICT");
    throw error;
  }
  return NextResponse.json({ ok: true, requestId: context.requestId });
});
