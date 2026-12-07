import { describe, expect, it } from "vitest";
import { canonicalJson, hashIdempotencyKey, hashIdempotencyPayload } from "./idempotency-core";

describe("idempotency canonicalization", () => {
  it("normalizes object key order while preserving array order", () => {
    expect(hashIdempotencyPayload({ b: 2, a: 1 })).toBe(hashIdempotencyPayload({ a: 1, b: 2 }));
    expect(hashIdempotencyPayload({ rows: [1, 2] })).not.toBe(hashIdempotencyPayload({ rows: [2, 1] }));
  });
  it("rejects values that are not stable JSON payloads", () => {
    expect(() => canonicalJson({ value: undefined })).toThrow();
    expect(() => canonicalJson({ value: Number.NaN })).toThrow();
    expect(() => canonicalJson({ value: new Date() })).toThrow();
  });
  it("namespaces idempotency keys", () => {
    expect(hashIdempotencyKey("invoice.create", "same-key")).not.toBe(hashIdempotencyKey("payment.create", "same-key"));
    expect(hashIdempotencyKey("invoice.create", "same-key")).toMatch(/^[0-9a-f]{64}$/);
  });
});
