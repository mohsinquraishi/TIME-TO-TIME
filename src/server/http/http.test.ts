// @vitest-environment node

import { describe, expect, it } from "vitest";
import { ApiError, toApiErrorResponse } from "./errors";
import { jsonSuccess, withApiHandler } from "./handler";
import { readJsonBody, type RuntimeSchema } from "./json";
import { createRequestContext } from "./request-context";

type ContactPayload = { name: string };

const contactSchema: RuntimeSchema<ContactPayload> = {
  safeParse(value) {
    if (
      typeof value === "object"
      && value !== null
      && "name" in value
      && typeof value.name === "string"
      && value.name.trim().length > 0
    ) {
      return { success: true, data: { name: value.name } };
    }
    return { success: false };
  },
};

function jsonRequest(body: string, headers: HeadersInit = { "content-type": "application/json" }) {
  return new Request("https://example.test/api/test", {
    method: "POST",
    headers,
    body,
  });
}

describe("server HTTP foundation", () => {
  it("parses and validates a JSON request", async () => {
    await expect(readJsonBody(jsonRequest('{"name":"Time To Time"}'), contactSchema))
      .resolves.toEqual({ name: "Time To Time" });
  });

  it("rejects a missing or unsupported content type", async () => {
    await expect(readJsonBody(jsonRequest("{}", {}), contactSchema))
      .rejects.toMatchObject({ code: "UNSUPPORTED_MEDIA_TYPE", status: 415 });
  });

  it("rejects malformed JSON without exposing parser details", async () => {
    await expect(readJsonBody(jsonRequest("{"), contactSchema))
      .rejects.toMatchObject({ code: "INVALID_JSON", status: 400 });
  });

  it("rejects a body above the configured byte limit before parsing", async () => {
    await expect(readJsonBody(
      jsonRequest('{"name":"too long"}', {
        "content-type": "application/json",
        "content-length": "19",
      }),
      contactSchema,
      { maxBytes: 8 },
    )).rejects.toMatchObject({ code: "PAYLOAD_TOO_LARGE", status: 413 });
  });

  it("enforces the streaming byte limit when Content-Length is absent", async () => {
    const request = new Request("https://example.test/api/test", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: new Blob(['{"name":"larger than limit"}']),
    });

    await expect(readJsonBody(request, contactSchema, { maxBytes: 8 }))
      .rejects.toMatchObject({ code: "PAYLOAD_TOO_LARGE", status: 413 });
  });

  it("rejects an invalid Content-Length header", async () => {
    await expect(readJsonBody(
      jsonRequest("{}", {
        "content-type": "application/json",
        "content-length": "not-a-number",
      }),
      contactSchema,
    )).rejects.toMatchObject({ code: "INVALID_REQUEST", status: 400 });
  });

  it("rejects a schema-invalid payload without exposing schema internals", async () => {
    await expect(readJsonBody(jsonRequest('{"name":"  "}'), contactSchema))
      .rejects.toMatchObject({ code: "VALIDATION_FAILED", status: 422 });
  });

  it("maps unavailable configuration to a safe 503 response", async () => {
    const response = toApiErrorResponse(new ApiError("SERVICE_UNAVAILABLE"), "request-503");
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "SERVICE_UNAVAILABLE",
        message: "Enquiry submission is temporarily unavailable. Please try again later.",
        requestId: "request-503",
      },
    });
  });

  it("maps unexpected exceptions to a generic response", async () => {
    const response = toApiErrorResponse(new Error("private database password"), "request-1");
    const body = await response.json() as { error: { code: string; message: string; requestId: string } };

    expect(response.status).toBe(500);
    expect(body.error).toEqual({
      code: "INTERNAL_ERROR",
      message: "An unexpected error occurred.",
      requestId: "request-1",
    });
    expect(JSON.stringify(body)).not.toContain("private database password");
  });

  it("adds a server request ID and no-store headers to successful responses", async () => {
    const handler = withApiHandler(async (_request, context) => jsonSuccess({ ok: true }, context));
    const response = await handler(new Request("https://example.test/api/test"));
    const body = await response.json() as { data: { ok: boolean }; requestId: string };

    expect(response.status).toBe(200);
    expect(response.headers.get("x-request-id")).toBe(body.requestId);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(body.data.ok).toBe(true);
  });


  it("forwards Next.js dynamic route context without trusting request fields", async () => {
    const handler = withApiHandler(async (_request, _context, routeContext) => {
      const params = await (routeContext as { params: Promise<{ customerId: string }> }).params;
      return Response.json({ customerId: params.customerId });
    });
    const response = await handler(
      new Request("https://example.test/api/admin/customers/customer-123"),
      { params: Promise.resolve({ customerId: "customer-123" }) },
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ customerId: "customer-123" });
  });

  it("maps known API errors through the common handler", async () => {
    const handler = withApiHandler(async () => {
      throw new ApiError("CONFLICT");
    });
    const response = await handler(new Request("https://example.test/api/test"));
    const body = await response.json() as { error: { code: string; requestId: string } };

    expect(response.status).toBe(409);
    expect(response.headers.get("x-request-id")).toBe(body.error.requestId);
    expect(body.error.code).toBe("CONFLICT");
  });

  it("generates a fresh request ID and a valid receive timestamp", () => {
    const first = createRequestContext();
    const second = createRequestContext();

    expect(first.requestId).not.toBe(second.requestId);
    expect(Number.isNaN(Date.parse(first.receivedAt))).toBe(false);
  });
});
