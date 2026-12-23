// @vitest-environment node

import { afterEach, describe, expect, it } from "vitest";
import { POST } from "@/app/api/public/enquiries/route";

const mutableEnv = process.env as Record<string, string | undefined>;

const originalEnv = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  appOrigin: process.env.APP_ORIGIN,
  proxyHops: process.env.PUBLIC_ENQUIRY_TRUSTED_PROXY_HOPS,
  secret: process.env.PUBLIC_ENQUIRY_RATE_LIMIT_SECRET,
  ttlReady: process.env.PUBLIC_ENQUIRY_TTL_READY,
  nodeEnv: process.env.NODE_ENV,
};

function configureEnv() {
  process.env.FIREBASE_PROJECT_ID = "demo-time-to-time";
  process.env.APP_ORIGIN = "https://time-to-time.example";
  delete process.env.PUBLIC_ENQUIRY_TRUSTED_PROXY_HOPS;
  delete process.env.PUBLIC_ENQUIRY_RATE_LIMIT_SECRET;
  delete process.env.PUBLIC_ENQUIRY_TTL_READY;
}

afterEach(() => {
  if (originalEnv.projectId === undefined) delete process.env.FIREBASE_PROJECT_ID;
  else process.env.FIREBASE_PROJECT_ID = originalEnv.projectId;
  if (originalEnv.appOrigin === undefined) delete process.env.APP_ORIGIN;
  else process.env.APP_ORIGIN = originalEnv.appOrigin;
  if (originalEnv.proxyHops === undefined) delete process.env.PUBLIC_ENQUIRY_TRUSTED_PROXY_HOPS;
  else process.env.PUBLIC_ENQUIRY_TRUSTED_PROXY_HOPS = originalEnv.proxyHops;
  if (originalEnv.secret === undefined) delete process.env.PUBLIC_ENQUIRY_RATE_LIMIT_SECRET;
  else process.env.PUBLIC_ENQUIRY_RATE_LIMIT_SECRET = originalEnv.secret;
  if (originalEnv.ttlReady === undefined) delete process.env.PUBLIC_ENQUIRY_TTL_READY;
  else process.env.PUBLIC_ENQUIRY_TTL_READY = originalEnv.ttlReady;
  if (originalEnv.nodeEnv === undefined) delete mutableEnv.NODE_ENV;
  else mutableEnv.NODE_ENV = originalEnv.nodeEnv;
});

function request(headers: HeadersInit = {}, body = "{}") {
  return new Request("https://time-to-time.example/api/public/enquiries", {
    method: "POST",
    headers,
    body,
  });
}

describe("public enquiry HTTP boundary", () => {
  it("rejects absent and mismatched Origin headers", async () => {
    configureEnv();
    const missing = await POST(request({ "content-type": "application/json" }));
    expect(missing.status).toBe(403);
    const mismatch = await POST(request({
      "content-type": "application/json", origin: "https://attacker.example",
    }));
    expect(mismatch.status).toBe(403);
  });

  it("fails closed when a trusted client address is unavailable", async () => {
    configureEnv();
    mutableEnv.NODE_ENV = "production";
    process.env.PUBLIC_ENQUIRY_TRUSTED_PROXY_HOPS = "1";
    process.env.PUBLIC_ENQUIRY_RATE_LIMIT_SECRET = "production-test-secret-with-more-than-32-characters";
    process.env.PUBLIC_ENQUIRY_TTL_READY = "true";
    const response = await POST(request({
      "content-type": "application/json", origin: "https://time-to-time.example",
    }));
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({
      error: { code: "SERVICE_UNAVAILABLE" },
    });
  });

  it("rejects honeypot and too-fast submissions before persistence", async () => {
    configureEnv();
    const headers = {
      origin: "https://time-to-time.example",
      "x-forwarded-for": "198.51.100.9",
      "content-type": "application/json",
    };
    const basePayload = {
      contactName: "Test Contact",
      contactPhone: "+91 98765 43210",
      productCategories: ["stencils"],
      message: "Please discuss a stencil.",
    };
    const honeypot = await POST(request(headers, JSON.stringify({
      ...basePayload, formStartedAt: Date.now() - 5_000, website: "filled-by-bot",
    })));
    expect(honeypot.status).toBe(422);
    await expect(honeypot.json()).resolves.toMatchObject({
      error: { code: "VALIDATION_FAILED" },
    });

    const tooFast = await POST(request(headers, JSON.stringify({
      ...basePayload, formStartedAt: Date.now(), website: "",
    })));
    expect(tooFast.status).toBe(422);
    await expect(tooFast.json()).resolves.toMatchObject({
      error: { code: "VALIDATION_FAILED" },
    });
  });

  it("requires JSON and enforces the 8 KiB body limit", async () => {
    configureEnv();
    const unsupported = await POST(request({
      origin: "https://time-to-time.example", "x-forwarded-for": "198.51.100.9",
    }));
    expect(unsupported.status).toBe(415);

    const oversized = await POST(request({
      origin: "https://time-to-time.example", "x-forwarded-for": "198.51.100.9",
      "content-type": "application/json", "content-length": "9000",
    }));
    expect(oversized.status).toBe(413);
  });
});
