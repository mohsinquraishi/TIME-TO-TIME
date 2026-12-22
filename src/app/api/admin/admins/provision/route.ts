import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError } from "@/server/http/errors";
import { readJsonBody } from "@/server/http/json";
import { withAdminApi } from "@/lib/auth/with-admin-api";
import { AdminProvisioningError, provisionAdminAccount } from "@/lib/auth/provision-admin";

export const runtime = "nodejs";
const bodySchema = z.object({
  uid: z.string().trim().min(1).max(128),
  email: z.string().trim().email().max(254),
}).strict();

export const POST = withAdminApi(async (request, context, actor) => {
  const body = await readJsonBody(request, bodySchema, { maxBytes: 8 * 1024 });
  try {
    await provisionAdminAccount({
      uid: body.uid,
      email: body.email,
      actorUid: actor.uid,
      requestId: context.requestId,
    });
  } catch (error) {
    if (error instanceof AdminProvisioningError) throw new ApiError("CONFLICT");
    throw error;
  }
  return NextResponse.json({ ok: true, requestId: context.requestId }, { status: 201 });
});
