import { getServerEnv } from "@/lib/env";
import { readIdempotencyKey } from "@/lib/platform/common";
import { ApiError } from "@/server/http/errors";
import { jsonSuccess, withApiHandler } from "@/server/http/handler";
import { readJsonBody } from "@/server/http/json";
import { resolveTrustedClientAddress } from "@/features/public-enquiries/client-address";
import { getPublicEnquiryRuntimeConfig } from "@/features/public-enquiries/runtime-config";
import { publicEnquirySchema } from "@/features/public-enquiries/schema";
import { createPublicEnquiry } from "@/features/public-enquiries/service";
import {
  createAddressDigest,
  getRateLimitWindowStart,
} from "@/features/public-enquiries/rate-limit";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 8 * 1024;
const MIN_FORM_AGE_MS = 3_000;
const MAX_FORM_AGE_MS = 24 * 60 * 60 * 1000;

export const POST = withApiHandler(async (request, context) => {
  let appOrigin: string;
  try {
    appOrigin = getServerEnv().APP_ORIGIN;
  } catch {
    throw new ApiError("SERVICE_UNAVAILABLE");
  }
  if (request.headers.get("origin") !== appOrigin) throw new ApiError("FORBIDDEN");

  const config = getPublicEnquiryRuntimeConfig();
  const clientAddress = resolveTrustedClientAddress(
    request.headers.get("x-forwarded-for"),
    config.trustedProxyHops,
  );
  const resolvedAddress = clientAddress ?? (process.env.NODE_ENV !== "production" ? "127.0.0.1" : null);
  if (!resolvedAddress) throw new ApiError("SERVICE_UNAVAILABLE");

  const data = await readJsonBody(request, publicEnquirySchema, { maxBytes: MAX_BODY_BYTES });
  const elapsed = Date.now() - data.formStartedAt;
  if (data.website?.trim() || elapsed < MIN_FORM_AGE_MS || elapsed > MAX_FORM_AGE_MS) {
    throw new ApiError("VALIDATION_FAILED");
  }

  const idempotencyKey = readIdempotencyKey(request);
  const nowMs = Date.now();
  const windowStartMs = getRateLimitWindowStart(nowMs);
  await createPublicEnquiry({
    data,
    idempotencyKey,
    requestId: context.requestId,
    addressDigest: createAddressDigest(resolvedAddress, config.rateLimitSecret),
    windowStartMs,
    nowMs,
  });

  return jsonSuccess({ accepted: true }, context, 202);
});
