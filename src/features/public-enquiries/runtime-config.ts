import "server-only";

import { ApiError } from "@/server/http/errors";

export type PublicEnquiryRuntimeConfig = Readonly<{
  trustedProxyHops: number;
  rateLimitSecret: string;
}>;

const LOCAL_RATE_LIMIT_SECRET = "local-development-only-public-enquiry-secret";

export function getPublicEnquiryRuntimeConfig(
  env: NodeJS.ProcessEnv = process.env,
): PublicEnquiryRuntimeConfig {
  const production = env.NODE_ENV === "production";
  const rawHops = env.PUBLIC_ENQUIRY_TRUSTED_PROXY_HOPS;
  const trustedProxyHops = rawHops === undefined && !production ? 0 : Number(rawHops);
  const rateLimitSecret = env.PUBLIC_ENQUIRY_RATE_LIMIT_SECRET ?? (!production ? LOCAL_RATE_LIMIT_SECRET : "");
  const ttlReady = !production || env.PUBLIC_ENQUIRY_TTL_READY === "true";

  if (!Number.isSafeInteger(trustedProxyHops) || trustedProxyHops < (production ? 1 : 0) || trustedProxyHops > 5) {
    throw new ApiError("SERVICE_UNAVAILABLE");
  }
  if (rateLimitSecret.length < 32 || !ttlReady) throw new ApiError("SERVICE_UNAVAILABLE");

  return { trustedProxyHops, rateLimitSecret };
}
