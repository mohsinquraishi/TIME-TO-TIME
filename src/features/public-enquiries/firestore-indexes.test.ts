import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("public enquiry Firestore TTL policy", () => {
  it("expires rate-limit and public idempotency records without indexing private payloads", async () => {
    const config = JSON.parse(await readFile("firestore.indexes.json", "utf8")) as {
      fieldOverrides?: Array<{ collectionGroup: string; fieldPath: string; ttl?: boolean }>;
    };
    const overrides = config.fieldOverrides ?? [];
    expect(overrides).toContainEqual({
      collectionGroup: "publicRateLimits", fieldPath: "expiresAt", ttl: true, indexes: [],
    });
    expect(overrides).toContainEqual({
      collectionGroup: "publicEnquiryIdempotency", fieldPath: "expiresAt", ttl: true, indexes: [],
    });
  });
});
