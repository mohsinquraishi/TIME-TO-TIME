import "server-only";

import { createHash } from "node:crypto";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import { appendAuditEventInTransaction } from "@/lib/audit/audit-event";
import { hashRequest } from "@/lib/platform/common";
import { ApiError } from "@/server/http/errors";
import {
  createRateLimitDocumentId,
  isRateLimitExceeded,
  PUBLIC_ENQUIRY_IDEMPOTENCY_TTL_MS,
  PUBLIC_ENQUIRY_RATE_LIMIT_TTL_MS,
} from "./rate-limit";
import type { PublicEnquiryInput } from "./schema";

const PUBLIC_ACTOR = "public:website";
const PUBLIC_OPERATION = "public.enquiry.create";

export async function createPublicEnquiry(input: {
  data: PublicEnquiryInput;
  idempotencyKey: string;
  requestId: string;
  addressDigest: string;
  windowStartMs: number;
  nowMs?: number;
}): Promise<{ accepted: true; replayed: boolean }> {
  const db = getAdminDb();
  const nowMs = input.nowMs ?? Date.now();
  const enquiryRef = db.collection("enquiries").doc();
  const idempotencyDigest = createHash("sha256")
    .update(PUBLIC_ACTOR).update("\0").update(PUBLIC_OPERATION).update("\0").update(input.idempotencyKey)
    .digest("hex");
  const idempotencyRef = db.collection("publicEnquiryIdempotency").doc(idempotencyDigest);
  const rateLimitRef = db.collection("publicRateLimits").doc(
    createRateLimitDocumentId(input.addressDigest, input.windowStartMs),
  );
  const requestHash = hashRequest(input.data);

  const result = await db.runTransaction(async (transaction) => {
    const previous = await transaction.get(idempotencyRef);
    if (previous.exists) {
      const expiresAt = previous.get("expiresAt");
      const expiryMs = expiresAt instanceof Timestamp ? expiresAt.toMillis() : 0;
      if (expiryMs > nowMs) {
        if (previous.get("requestHash") !== requestHash) throw new ApiError("CONFLICT");
        return { accepted: true as const, replayed: true };
      }
    }

    const rateLimit = await transaction.get(rateLimitRef);
    const currentCount = rateLimit.exists ? Number(rateLimit.get("count")) : 0;
    if (!Number.isSafeInteger(currentCount) || currentCount < 0) throw new ApiError("INTERNAL_ERROR");
    if (isRateLimitExceeded(currentCount)) throw new ApiError("RATE_LIMITED");

    const contactSnapshot = {
      name: input.data.contactName,
      phone: input.data.contactPhone,
      email: input.data.contactEmail || null,
      location: input.data.contactLocation || null,
    };
    transaction.create(enquiryRef, {
      customerId: null,
      contactSnapshot,
      source: "website",
      productCategories: input.data.productCategories,
      initialRequirements: input.data.message,
      status: "new",
      createdAt: FieldValue.serverTimestamp(),
      createdBy: PUBLIC_ACTOR,
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: PUBLIC_ACTOR,
      schemaVersion: 1,
    });

    transaction.set(rateLimitRef, {
      addressDigest: input.addressDigest,
      windowStartedAt: Timestamp.fromMillis(input.windowStartMs),
      count: currentCount + 1,
      expiresAt: Timestamp.fromMillis(input.windowStartMs + PUBLIC_ENQUIRY_RATE_LIMIT_TTL_MS),
      schemaVersion: 1,
    });

    transaction.set(idempotencyRef, {
      actor: PUBLIC_ACTOR,
      operation: PUBLIC_OPERATION,
      requestHash,
      requestId: input.requestId,
      createdAt: FieldValue.serverTimestamp(),
      expiresAt: Timestamp.fromMillis(nowMs + PUBLIC_ENQUIRY_IDEMPOTENCY_TTL_MS),
      schemaVersion: 1,
    });

    const activityRef = db.collection("activityEvents").doc();
    transaction.create(activityRef, {
      entityType: "enquiry",
      entityId: enquiryRef.id,
      action: "enquiry.public_submitted",
      summary: "Website enquiry submitted",
      actorUid: PUBLIC_ACTOR,
      requestId: input.requestId,
      occurredAt: FieldValue.serverTimestamp(),
      schemaVersion: 1,
    });
    appendAuditEventInTransaction(transaction, {
      entityType: "enquiry",
      entityId: enquiryRef.id,
      action: "enquiry.public_submitted",
      actorUid: PUBLIC_ACTOR,
      requestId: input.requestId,
    });

    return { accepted: true as const, replayed: false };
  });

  return result;
}
