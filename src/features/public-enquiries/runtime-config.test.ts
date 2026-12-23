// @vitest-environment node

import { describe, expect, it } from "vitest";
import { getPublicEnquiryRuntimeConfig } from "./runtime-config";

describe("public enquiry runtime configuration", () => {
  it("allows a local-only default with no trusted proxy", () => {
    expect(getPublicEnquiryRuntimeConfig({ NODE_ENV: "development" })).toMatchObject({ trustedProxyHops: 0 });
  });

  it("requires verified proxy hops and a long secret in production", () => {
    expect(() => getPublicEnquiryRuntimeConfig({ NODE_ENV: "production" })).toThrow();
    expect(() => getPublicEnquiryRuntimeConfig({
      NODE_ENV: "production", PUBLIC_ENQUIRY_TRUSTED_PROXY_HOPS: "0",
      PUBLIC_ENQUIRY_RATE_LIMIT_SECRET: "a".repeat(40), PUBLIC_ENQUIRY_TTL_READY: "true",
    })).toThrow();
  });

  it("fails closed until production TTL policies are verified active", () => {
    expect(() => getPublicEnquiryRuntimeConfig({
      NODE_ENV: "production", PUBLIC_ENQUIRY_TRUSTED_PROXY_HOPS: "2",
      PUBLIC_ENQUIRY_RATE_LIMIT_SECRET: "a".repeat(40),
    })).toThrow();
  });

  it("accepts valid production configuration", () => {
    expect(getPublicEnquiryRuntimeConfig({
      NODE_ENV: "production", PUBLIC_ENQUIRY_TRUSTED_PROXY_HOPS: "2",
      PUBLIC_ENQUIRY_RATE_LIMIT_SECRET: "a".repeat(40), PUBLIC_ENQUIRY_TTL_READY: "true",
    })).toEqual({ trustedProxyHops: 2, rateLimitSecret: "a".repeat(40) });
  });
});
