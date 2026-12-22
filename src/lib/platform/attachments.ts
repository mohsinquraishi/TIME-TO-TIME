import "server-only";

import { FieldValue, type Transaction } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import { appendAuditEventInTransaction } from "@/lib/audit/audit-event";
import { ApiError } from "@/server/http/errors";

export type AttachmentOwner = "customer" | "enquiry";

export type PrivateAttachmentMetadataInput = Readonly<{
  ownerType: AttachmentOwner;
  ownerId: string;
  originalName: string;
  contentType: string;
  sizeBytes: number;
  storageObjectPath: string;
}>;

export function isPrivateObjectPath(value: string, ownerType: AttachmentOwner, ownerId: string): boolean {
  if (value.includes("..") || value.startsWith("/") || value.includes("?") || value.includes("#")) return false;
  const prefix = `private/${ownerType}/${ownerId}/`;
  const objectId = value.startsWith(prefix) ? value.slice(prefix.length) : "";
  return /^[A-Za-z0-9_-]{16,128}$/.test(objectId);
}

/** Called only by a trusted server-side storage adapter after an upload has been validated. */
export async function registerPrivateAttachmentMetadataInTransaction(
  transaction: Transaction,
  input: PrivateAttachmentMetadataInput,
  actorUid: string,
  requestId: string,
): Promise<string> {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(input.ownerId)
    || !input.originalName.trim() || input.originalName.length > 255 || input.originalName.includes("/") || input.originalName.includes(String.fromCharCode(92)) || [...input.originalName].some((character) => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127)
    || !/^[\w.+-]+\/[\w.+-]+$/.test(input.contentType)
    || !Number.isSafeInteger(input.sizeBytes) || input.sizeBytes < 1
    || !isPrivateObjectPath(input.storageObjectPath, input.ownerType, input.ownerId)) {
    throw new ApiError("VALIDATION_FAILED");
  }
  const parentCollection = input.ownerType === "customer" ? "customers" : "enquiries";
  const parent = await transaction.get(getAdminDb().collection(parentCollection).doc(input.ownerId));
  if (!parent.exists) throw new ApiError("NOT_FOUND");
  const ref = getAdminDb().collection("attachmentMetadata").doc();
  transaction.create(ref, {
    ownerType: input.ownerType,
    ownerId: input.ownerId,
    originalName: input.originalName.trim(),
    contentType: input.contentType,
    sizeBytes: input.sizeBytes,
    storageObjectPath: input.storageObjectPath,
    access: "admin_only",
    status: "private",
    uploadedBy: actorUid,
    createdAt: FieldValue.serverTimestamp(),
    schemaVersion: 1,
  });
  const activityRef = getAdminDb().collection("activityEvents").doc();
  transaction.create(activityRef, {
    entityType: input.ownerType,
    entityId: input.ownerId,
    action: "attachment.metadata.registered",
    summary: "Private attachment metadata registered",
    actorUid,
    requestId,
    occurredAt: FieldValue.serverTimestamp(),
    schemaVersion: 1,
  });
  appendAuditEventInTransaction(transaction, {
    entityType: input.ownerType,
    entityId: input.ownerId,
    action: "attachment.metadata.registered",
    actorUid,
    requestId,
  });
  return ref.id;
}

export async function listPrivateAttachmentMetadata(ownerType: AttachmentOwner, ownerId: string) {
  const db = getAdminDb();
  const parentCollection = ownerType === "customer" ? "customers" : "enquiries";
  const parent = await db.collection(parentCollection).doc(ownerId).get();
  if (!parent.exists) throw new ApiError("NOT_FOUND");
  const snapshot = await db.collection("attachmentMetadata")
    .where("ownerType", "==", ownerType)
    .where("ownerId", "==", ownerId)
    .orderBy("createdAt", "desc")
    .limit(100)
    .get();
  return snapshot.docs.map((document) => {
    const data = document.data();
    return {
      id: document.id,
      originalName: data.originalName,
      contentType: data.contentType,
      sizeBytes: data.sizeBytes,
      access: "admin_only" as const,
      status: data.status,
      createdAt: data.createdAt?.toDate?.().toISOString?.() ?? null,
    };
  });
}
