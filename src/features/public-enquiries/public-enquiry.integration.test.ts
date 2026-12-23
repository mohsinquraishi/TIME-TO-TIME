import { createHash, randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { getAdminDb } from "@/lib/firebase/admin";
import { createPublicEnquiry } from "./service";
import { getRateLimitWindowStart } from "./rate-limit";
import type { PublicEnquiryInput } from "./schema";

const db = getAdminDb();
const nowMs = Date.now();
const windowStartMs = getRateLimitWindowStart(nowMs);
const markers: string[] = [];
const requestIds: string[] = [];
const addressDigests: string[] = [];

function payload(marker: string): PublicEnquiryInput {
  markers.push(marker);
  return {
    contactName: `Phase 9 Public Test ${marker}`,
    contactPhone: "+91 98765 43210",
    contactEmail: "phase9@example.test",
    contactLocation: "Hyderabad",
    productCategories: ["stencils"],
    message: marker,
    formStartedAt: nowMs - 5_000,
  };
}

function digest(label: string): string {
  const value = createHash("sha256").update(label).digest("hex");
  addressDigests.push(value);
  return value;
}

afterAll(async () => {
  for (const marker of markers) {
    const enquiries = await db.collection("enquiries").where("initialRequirements", "==", marker).get();
    for (const enquiry of enquiries.docs) {
      const [activity, audit] = await Promise.all([
        db.collection("activityEvents").where("entityId", "==", enquiry.id).get(),
        db.collection("auditEvents").where("entityId", "==", enquiry.id).get(),
      ]);
      const batch = db.batch();
      batch.delete(enquiry.ref);
      activity.docs.forEach((doc) => batch.delete(doc.ref));
      audit.docs.forEach((doc) => batch.delete(doc.ref));
      await batch.commit();
    }
  }
  for (const requestId of requestIds) {
    const records = await db.collection("publicEnquiryIdempotency").where("requestId", "==", requestId).get();
    const batch = db.batch();
    records.docs.forEach((doc) => batch.delete(doc.ref));
    if (!records.empty) await batch.commit();
  }
  for (const addressDigest of addressDigests) {
    const records = await db.collection("publicRateLimits").where("addressDigest", "==", addressDigest).get();
    const batch = db.batch();
    records.docs.forEach((doc) => batch.delete(doc.ref));
    if (!records.empty) await batch.commit();
  }
});

describe("Phase 9 public enquiry persistence (Auth + Firestore emulators)", () => {
  it("creates a Website enquiry with server attribution and atomic activity/audit", async () => {
    const marker = `phase9-public-${randomUUID()}`;
    const requestId = randomUUID();
    requestIds.push(requestId);
    const addressDigest = digest("phase9-write-" + randomUUID());
    const result = await createPublicEnquiry({
      data: payload(marker), idempotencyKey: `phase9-create-${randomUUID()}`,
      requestId, addressDigest, windowStartMs, nowMs,
    });

    expect(result).toEqual({ accepted: true, replayed: false });
    const enquiry = await db.collection("enquiries").where("initialRequirements", "==", marker).get();
    expect(enquiry.size).toBe(1);
    const record = enquiry.docs[0]!;
    expect(record.data()).toMatchObject({
      customerId: null,
      source: "website",
      status: "new",
      createdBy: "public:website",
      updatedBy: "public:website",
      contactSnapshot: {
        name: `Phase 9 Public Test ${marker}`,
        phone: "+91 98765 43210",
        email: "phase9@example.test",
        location: "Hyderabad",
      },
    });
    expect(record.data()).not.toHaveProperty("assignedAdminUid");
    expect(record.data()).not.toHaveProperty("quoteId");
    expect(record.data()).not.toHaveProperty("orderId");
    expect(record.data()).not.toHaveProperty("paymentId");
    expect(record.data()).not.toHaveProperty("clientAddress");
    expect(record.data()).not.toHaveProperty("ipAddress");
    const matchingCustomers = await db.collection("customers").where("displayName", "==", `Phase 9 Public Test ${marker}`).get();
    expect(matchingCustomers.empty).toBe(true);

    const rateDocs = await db.collection("publicRateLimits").where("addressDigest", "==", addressDigest).get();
    expect(rateDocs.size).toBe(1);
    const rateDoc = rateDocs.docs[0];
    if (!rateDoc) throw new Error("Expected a public rate-limit record.");
    expect(rateDoc.data()).not.toHaveProperty("clientAddress");
    expect(rateDoc.data()).not.toHaveProperty("ipAddress");

    const [activity, audit] = await Promise.all([
      db.collection("activityEvents").where("entityId", "==", record.id).get(),
      db.collection("auditEvents").where("entityId", "==", record.id).get(),
    ]);
    expect(activity.docs).toHaveLength(1);
    expect(activity.docs[0]!.get("action")).toBe("enquiry.public_submitted");
    expect(activity.docs[0]!.get("actorUid")).toBe("public:website");
    expect(audit.docs).toHaveLength(1);
    expect(audit.docs[0]!.get("actorUid")).toBe("public:website");
  });

  it("replays an identical idempotent request and conflicts on changed payload", async () => {
    const marker = `phase9-idempotent-${randomUUID()}`;
    const requestId = randomUUID();
    requestIds.push(requestId);
    const addressDigest = digest("phase9-idempotent-" + randomUUID());
    const idempotencyKey = `phase9-replay-${randomUUID()}`;
    const data = payload(marker);
    const first = await createPublicEnquiry({ data, idempotencyKey, requestId, addressDigest, windowStartMs, nowMs });
    const replay = await createPublicEnquiry({ data, idempotencyKey, requestId: randomUUID(), addressDigest, windowStartMs, nowMs });
    expect(first.replayed).toBe(false);
    expect(replay.replayed).toBe(true);
    await expect(createPublicEnquiry({
      data: { ...data, message: marker + "-changed" },
      idempotencyKey, requestId: randomUUID(), addressDigest, windowStartMs, nowMs,
    })).rejects.toMatchObject({ code: "CONFLICT" });
    expect((await db.collection("enquiries").where("initialRequirements", "==", marker).get()).size).toBe(1);
  });

  it("caps concurrent submissions at five for the same client window", async () => {
    const addressDigest = digest("phase9-concurrent-rate-" + randomUUID());
    const submissions = Array.from({ length: 6 }, () => {
      const marker = `phase9-concurrent-${randomUUID()}`;
      const requestId = randomUUID();
      requestIds.push(requestId);
      return createPublicEnquiry({
        data: payload(marker),
        idempotencyKey: `phase9-concurrent-key-${randomUUID()}`,
        requestId, addressDigest, windowStartMs, nowMs,
      });
    });
    const results = await Promise.allSettled(submissions);
    const accepted = results.filter((result) => result.status === "fulfilled");
    const rejected = results.filter((result): result is PromiseRejectedResult => result.status === "rejected");
    expect(accepted).toHaveLength(5);
    expect(rejected).toHaveLength(1);
    expect(rejected[0]?.reason).toMatchObject({ code: "RATE_LIMITED" });
  });

  it("enforces the five-per-window limit atomically for a client address", async () => {
    const addressDigest = digest("phase9-rate-limit-" + randomUUID());
    for (let index = 0; index < 5; index += 1) {
      const marker = `phase9-rate-${randomUUID()}`;
      const requestId = randomUUID();
      requestIds.push(requestId);
      const result = await createPublicEnquiry({
        data: payload(marker), idempotencyKey: `phase9-rate-${randomUUID()}`,
        requestId, addressDigest, windowStartMs, nowMs,
      });
      expect(result.accepted).toBe(true);
    }
    await expect(createPublicEnquiry({
      data: payload(`phase9-rate-rejected-${randomUUID()}`),
      idempotencyKey: `phase9-rate-${randomUUID()}`, requestId: randomUUID(),
      addressDigest, windowStartMs, nowMs,
    })).rejects.toMatchObject({ code: "RATE_LIMITED" });
  });
});
