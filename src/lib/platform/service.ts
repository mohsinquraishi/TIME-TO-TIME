import "server-only";

import { FieldPath, FieldValue, Timestamp, type DocumentData, type Query, type QueryDocumentSnapshot } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import { appendAuditEventInTransaction } from "@/lib/audit/audit-event";
import { ApiError } from "@/server/http/errors";
import {
  assertRecordId,
  decodeCursor,
  encodeCursor,
  parsePageSize,
  runIdempotentTransaction,
  type Cursor,
} from "./common";
import type {
  CommunicationCreateInput,
  ContactCreateInput,
  CustomerCreateInput,
  CustomerUpdateInput,
  EnquiryCreateInput,
  LocationCreateInput,
} from "./schemas";

export function normalizeName(value: string): string {
  return value.trim().normalize("NFKC").replace(/\s+/g, " ").toLowerCase();
}

export function normalizePhone(value: string): string {
  const trimmed = value.trim();
  const digits = trimmed.replace(/\D/g, "");
  return trimmed.startsWith("+") ? `+${digits}` : digits;
}

function appendActivity(transaction: import("firebase-admin/firestore").Transaction, input: {
  entityType: string;
  entityId: string;
  action: string;
  summary: string;
  actorUid: string;
  requestId: string;
}) {
  const ref = getAdminDb().collection("activityEvents").doc();
  transaction.create(ref, {
    ...input,
    occurredAt: FieldValue.serverTimestamp(),
    schemaVersion: 1,
  });
  appendAuditEventInTransaction(transaction, {
    entityType: input.entityType,
    entityId: input.entityId,
    action: input.action,
    actorUid: input.actorUid,
    requestId: input.requestId,
  });
}

function toSerializable(value: unknown): unknown {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (Array.isArray(value)) return value.map(toSerializable);
  if (value !== null && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([key, item]) => [key, toSerializable(item)]));
  }
  return value;
}

function toPlain(doc: QueryDocumentSnapshot<DocumentData>): Record<string, unknown> & { id: string } {
  const data = toSerializable(doc.data()) as Record<string, unknown>;
  return { id: doc.id, ...data };
}

function pageResult(
  docs: QueryDocumentSnapshot<DocumentData>[],
  pageSize: number,
  sort: Cursor["sort"],
) {
  const hasMore = docs.length > pageSize;
  const page = hasMore ? docs.slice(0, pageSize) : docs;
  const last = page.at(-1);
  let nextCursor: string | null = null;
  if (hasMore && last) {
    const value = sort === "normalizedName"
      ? String(last.get("normalizedName") ?? "")
      : (last.get(sort) as Timestamp).toMillis();
    nextCursor = encodeCursor({ sort, value, id: last.id });
  }
  return { items: page.map(toPlain), nextCursor, hasMore };
}

function applyCursor(query: Query<DocumentData>, cursor: Cursor | null, sort: Cursor["sort"]) {
  if (!cursor) return query;
  const value = sort === "normalizedName" ? cursor.value : Timestamp.fromMillis(cursor.value as number);
  return query.startAfter(value, cursor.id);
}

export async function createCustomer(input: {
  data: CustomerCreateInput; actorUid: string; requestId: string; idempotencyKey: string;
}) {
  const db = getAdminDb();
  const ref = db.collection("customers").doc();
  const payload = input.data;
  const result = await runIdempotentTransaction({
    db: getAdminDb(), actorUid: input.actorUid, operation: "customer.create", idempotencyKey: input.idempotencyKey,
    requestId: input.requestId, payload,
    execute: async (transaction) => {
      transaction.create(ref, {
        customerType: payload.customerType,
        displayName: payload.displayName,
        normalizedName: normalizeName(payload.displayName),
        ...(payload.businessName ? { businessName: payload.businessName } : {}),
        ...(payload.primaryPhone ? { primaryPhone: payload.primaryPhone, normalizedPhone: normalizePhone(payload.primaryPhone) } : {}),
        ...(payload.email ? { email: payload.email } : {}),
        status: "active",
        createdAt: FieldValue.serverTimestamp(),
        createdBy: input.actorUid,
        updatedAt: FieldValue.serverTimestamp(),
        updatedBy: input.actorUid,
        schemaVersion: 1,
      });
      appendActivity(transaction, {
        entityType: "customer", entityId: ref.id, action: "customer.created",
        summary: "Customer record created", actorUid: input.actorUid, requestId: input.requestId,
      });
      return { customerId: ref.id };
    },
  });
  return { ...result.value, replayed: result.replayed };
}

export async function updateCustomer(input: {
  customerId: string; data: CustomerUpdateInput; actorUid: string; requestId: string; idempotencyKey: string;
}) {
  assertRecordId(input.customerId);
  const db = getAdminDb();
  const ref = db.collection("customers").doc(input.customerId);
  const result = await runIdempotentTransaction({
    db, actorUid: input.actorUid, operation: `customer.update:${input.customerId}`,
    idempotencyKey: input.idempotencyKey, requestId: input.requestId, payload: input.data,
    execute: async (transaction) => {
      const snapshot = await transaction.get(ref);
      if (!snapshot.exists) throw new ApiError("NOT_FOUND");
      const patch: Record<string, unknown> = {
        updatedAt: FieldValue.serverTimestamp(),
        updatedBy: input.actorUid,
      };
      if (input.data.customerType !== undefined) {
        patch.customerType = input.data.customerType;
        if (input.data.customerType === "individual" && input.data.businessName === undefined) patch.businessName = FieldValue.delete();
      }
      if (input.data.displayName !== undefined) {
        patch.displayName = input.data.displayName;
        patch.normalizedName = normalizeName(input.data.displayName);
      }
      if (input.data.businessName !== undefined) patch.businessName = input.data.businessName || FieldValue.delete();
      if (input.data.primaryPhone !== undefined) {
        patch.primaryPhone = input.data.primaryPhone;
        patch.normalizedPhone = normalizePhone(input.data.primaryPhone);
      }
      if (input.data.email !== undefined) patch.email = input.data.email || FieldValue.delete();
      if (input.data.status !== undefined) patch.status = input.data.status;
      if (input.data.customerType === "business" && !(input.data.businessName ?? snapshot.get("businessName"))) {
        throw new ApiError("VALIDATION_FAILED");
      }
      transaction.update(ref, patch);
      appendActivity(transaction, {
        entityType: "customer", entityId: ref.id, action: "customer.updated",
        summary: "Customer record updated", actorUid: input.actorUid, requestId: input.requestId,
      });
      return { customerId: ref.id };
    },
  });
  return { ...result.value, replayed: result.replayed };
}

export async function listCustomers(params: {
  pageSize: string | null; cursor: string | null; q: string | null; status: string | null;
}) {
  const pageSize = parsePageSize(params.pageSize);
  let query: Query<DocumentData> = getAdminDb().collection("customers");
  const rawSearch = params.q?.trim() ?? "";
  if (rawSearch.length > 80) throw new ApiError("INVALID_REQUEST");
  const search = rawSearch;
  const phoneSearch = search.length > 0 && /^[+()\d\s.-]+$/.test(search);
  const sort: Cursor["sort"] = search && !phoneSearch ? "normalizedName" : "createdAt";
  if (params.status) {
    if (!["active", "archived"].includes(params.status)) throw new ApiError("INVALID_REQUEST");
    query = query.where("status", "==", params.status);
  }
  if (search && phoneSearch) {
    query = query.where("normalizedPhone", "==", normalizePhone(search)).orderBy("createdAt", "desc").orderBy(FieldPath.documentId(), "desc");
  } else if (search) {
    const normalized = normalizeName(search);
    query = query.where("normalizedName", ">=", normalized)
      .where("normalizedName", "<=", `${normalized}\uf8ff`)
      .orderBy("normalizedName", "asc").orderBy(FieldPath.documentId(), "asc");
  } else {
    query = query.orderBy("createdAt", "desc").orderBy(FieldPath.documentId(), "desc");
  }
  const cursor = decodeCursor(params.cursor, sort);
  query = applyCursor(query, cursor, sort);
  const snapshot = await query.limit(pageSize + 1).get();
  return pageResult(snapshot.docs, pageSize, sort);
}

export async function createContact(input: {
  customerId: string; data: ContactCreateInput; actorUid: string; requestId: string; idempotencyKey: string;
}) {
  assertRecordId(input.customerId);
  if (input.data.locationId) assertRecordId(input.data.locationId);
  const db = getAdminDb();
  const customerRef = db.collection("customers").doc(input.customerId);
  const contactRef = db.collection("customerContacts").doc();
  const result = await runIdempotentTransaction({
    db, actorUid: input.actorUid, operation: `customer.contact.create:${input.customerId}`,
    idempotencyKey: input.idempotencyKey, requestId: input.requestId, payload: input.data,
    execute: async (transaction) => {
      const customer = await transaction.get(customerRef);
      if (!customer.exists || customer.get("status") !== "active") throw new ApiError("NOT_FOUND");
      if (input.data.locationId) {
        const location = await transaction.get(db.collection("customerLocations").doc(input.data.locationId));
        if (!location.exists || location.get("customerId") !== input.customerId || location.get("active") !== true) {
          throw new ApiError("VALIDATION_FAILED");
        }
      }
      const existingPrimary = input.data.isPrimary
        ? await transaction.get(db.collection("customerContacts").where("customerId", "==", input.customerId).where("active", "==", true).where("isPrimary", "==", true).limit(2))
        : null;
      if (existingPrimary && existingPrimary.size > 1) throw new Error("Primary contact invariant is already corrupt.");
      for (const existing of existingPrimary?.docs ?? []) transaction.update(existing.ref, {
        isPrimary: false, updatedAt: FieldValue.serverTimestamp(), updatedBy: input.actorUid,
      });
      transaction.create(contactRef, {
        customerId: input.customerId,
        name: input.data.name,
        phone: input.data.phone,
        normalizedPhone: normalizePhone(input.data.phone),
        ...(input.data.email ? { email: input.data.email } : {}),
        ...(input.data.roleOrRelationship ? { roleOrRelationship: input.data.roleOrRelationship } : {}),
        ...(input.data.locationId ? { locationId: input.data.locationId } : {}),
        isPrimary: input.data.isPrimary,
        active: true,
        ...(input.data.notes ? { notes: input.data.notes } : {}),
        createdAt: FieldValue.serverTimestamp(), createdBy: input.actorUid,
        updatedAt: FieldValue.serverTimestamp(), updatedBy: input.actorUid, schemaVersion: 1,
      });
      if (input.data.isPrimary) transaction.update(customerRef, {
        primaryContactId: contactRef.id,
        updatedAt: FieldValue.serverTimestamp(),
        updatedBy: input.actorUid,
      });
      appendActivity(transaction, {
        entityType: "customer", entityId: input.customerId, action: "customer.contact.created",
        summary: "Customer contact added", actorUid: input.actorUid, requestId: input.requestId,
      });
      return { contactId: contactRef.id };
    },
  });
  return { ...result.value, replayed: result.replayed };
}

export async function listContacts(customerId: string, params: { pageSize: string | null; cursor: string | null }) {
  assertRecordId(customerId);
  const db = getAdminDb();
  const customer = await db.collection("customers").doc(customerId).get();
  if (!customer.exists) throw new ApiError("NOT_FOUND");
  const pageSize = parsePageSize(params.pageSize);
  let query: Query<DocumentData> = db.collection("customerContacts")
    .where("customerId", "==", customerId).where("active", "==", true)
    .orderBy("createdAt", "desc").orderBy(FieldPath.documentId(), "desc");
  query = applyCursor(query, decodeCursor(params.cursor, "createdAt"), "createdAt");
  const snapshot = await query.limit(pageSize + 1).get();
  return pageResult(snapshot.docs, pageSize, "createdAt");
}

export async function createLocation(input: {
  customerId: string; data: LocationCreateInput; actorUid: string; requestId: string; idempotencyKey: string;
}) {
  assertRecordId(input.customerId);
  const db = getAdminDb();
  const customerRef = db.collection("customers").doc(input.customerId);
  const locationRef = db.collection("customerLocations").doc();
  const result = await runIdempotentTransaction({
    db, actorUid: input.actorUid, operation: `customer.location.create:${input.customerId}`,
    idempotencyKey: input.idempotencyKey, requestId: input.requestId, payload: input.data,
    execute: async (transaction) => {
      const customer = await transaction.get(customerRef);
      if (!customer.exists || customer.get("status") !== "active") throw new ApiError("NOT_FOUND");
      const existingDefault = input.data.isDefault
        ? await transaction.get(db.collection("customerLocations").where("customerId", "==", input.customerId).where("active", "==", true).where("isDefault", "==", true).limit(2))
        : null;
      if (existingDefault && existingDefault.size > 1) throw new Error("Default location invariant is already corrupt.");
      for (const existing of existingDefault?.docs ?? []) transaction.update(existing.ref, {
        isDefault: false, updatedAt: FieldValue.serverTimestamp(), updatedBy: input.actorUid,
      });
      transaction.create(locationRef, {
        customerId: input.customerId, ...input.data, active: true,
        createdAt: FieldValue.serverTimestamp(), createdBy: input.actorUid,
        updatedAt: FieldValue.serverTimestamp(), updatedBy: input.actorUid, schemaVersion: 1,
      });
      if (input.data.isDefault) transaction.update(customerRef, {
        primaryLocationId: locationRef.id,
        updatedAt: FieldValue.serverTimestamp(),
        updatedBy: input.actorUid,
      });
      appendActivity(transaction, {
        entityType: "customer", entityId: input.customerId, action: "customer.location.created",
        summary: "Customer location added", actorUid: input.actorUid, requestId: input.requestId,
      });
      return { locationId: locationRef.id };
    },
  });
  return { ...result.value, replayed: result.replayed };
}

export async function listLocations(customerId: string) {
  assertRecordId(customerId);
  const db = getAdminDb();
  const customer = await db.collection("customers").doc(customerId).get();
  if (!customer.exists) throw new ApiError("NOT_FOUND");
  const snapshot = await db.collection("customerLocations").where("customerId", "==", customerId)
    .orderBy("createdAt", "desc").limit(100).get();
  return snapshot.docs.map(toPlain);
}

export async function createEnquiry(input: {
  data: EnquiryCreateInput; actorUid: string; requestId: string; idempotencyKey: string;
}) {
  const db = getAdminDb();
  const ref = db.collection("enquiries").doc();
  const result = await runIdempotentTransaction({
    db, actorUid: input.actorUid, operation: "enquiry.create", idempotencyKey: input.idempotencyKey,
    requestId: input.requestId, payload: input.data,
    execute: async (transaction) => {
      if (input.data.customerId) assertRecordId(input.data.customerId);
      if (input.data.assignedAdminUid) assertRecordId(input.data.assignedAdminUid);
      const customer = input.data.customerId
        ? await transaction.get(db.collection("customers").doc(input.data.customerId))
        : null;
      if (customer && (!customer.exists || customer.get("status") !== "active")) throw new ApiError("NOT_FOUND");
      if (input.data.assignedAdminUid) {
        const admin = await transaction.get(db.collection("admins").doc(input.data.assignedAdminUid));
        if (!admin.exists || admin.get("active") !== true || admin.get("role") !== "admin") {
          throw new ApiError("VALIDATION_FAILED");
        }
      }
      const snapshotName = input.data.contactName?.trim() || customer?.get("displayName") || null;
      const snapshotPhone = input.data.contactPhone?.trim() || customer?.get("primaryPhone") || null;
      transaction.create(ref, {
        customerId: input.data.customerId ?? null,
        contactSnapshot: { name: snapshotName, phone: snapshotPhone },
        source: input.data.source,
        productCategories: input.data.productCategories,
        initialRequirements: input.data.initialRequirements,
        ...(input.data.assignedAdminUid ? { assignedAdminUid: input.data.assignedAdminUid } : {}),
        status: "new",
        createdAt: FieldValue.serverTimestamp(), createdBy: input.actorUid,
        updatedAt: FieldValue.serverTimestamp(), updatedBy: input.actorUid, schemaVersion: 1,
      });
      appendActivity(transaction, {
        entityType: "enquiry", entityId: ref.id, action: "enquiry.created",
        summary: "Enquiry recorded", actorUid: input.actorUid, requestId: input.requestId,
      });
      return { enquiryId: ref.id };
    },
  });
  return { ...result.value, replayed: result.replayed };
}

export async function listEnquiries(params: { pageSize: string | null; cursor: string | null; status: string | null }) {
  const pageSize = parsePageSize(params.pageSize);
  let query: Query<DocumentData> = getAdminDb().collection("enquiries");
  if (params.status) {
    if (!["new", "in_progress", "waiting_for_customer", "closed", "not_proceeding"].includes(params.status)) {
      throw new ApiError("INVALID_REQUEST");
    }
    query = query.where("status", "==", params.status);
  }
  query = query.orderBy("updatedAt", "desc").orderBy(FieldPath.documentId(), "desc");
  const cursor = decodeCursor(params.cursor, "updatedAt");
  query = applyCursor(query, cursor, "updatedAt");
  const snapshot = await query.limit(pageSize + 1).get();
  return pageResult(snapshot.docs, pageSize, "updatedAt");
}

export async function createCommunication(input: {
  enquiryId: string; data: CommunicationCreateInput; actorUid: string; requestId: string; idempotencyKey: string;
}) {
  assertRecordId(input.enquiryId);
  const db = getAdminDb();
  const enquiryRef = db.collection("enquiries").doc(input.enquiryId);
  const communicationRef = db.collection("communications").doc();
  const result = await runIdempotentTransaction({
    db, actorUid: input.actorUid, operation: `enquiry.communication.create:${input.enquiryId}`,
    idempotencyKey: input.idempotencyKey, requestId: input.requestId, payload: input.data,
    execute: async (transaction) => {
      const enquiry = await transaction.get(enquiryRef);
      if (!enquiry.exists) throw new ApiError("NOT_FOUND");
      const occurredAt = input.data.occurredAt
        ? Timestamp.fromDate(new Date(input.data.occurredAt))
        : Timestamp.now();
      transaction.create(communicationRef, {
        enquiryId: input.enquiryId,
        customerId: enquiry.get("customerId") ?? null,
        channel: input.data.channel,
        summary: input.data.summary,
        occurredAt,
        recordedAt: FieldValue.serverTimestamp(),
        recordedBy: input.actorUid,
        requestId: input.requestId,
        schemaVersion: 1,
      });
      appendActivity(transaction, {
        entityType: "enquiry", entityId: input.enquiryId, action: "enquiry.communication.recorded",
        summary: "Communication recorded", actorUid: input.actorUid, requestId: input.requestId,
      });
      return { communicationId: communicationRef.id };
    },
  });
  return { ...result.value, replayed: result.replayed };
}

export async function listCommunications(enquiryId: string, params: { pageSize: string | null; cursor: string | null }) {
  assertRecordId(enquiryId);
  const db = getAdminDb();
  const enquiry = await db.collection("enquiries").doc(enquiryId).get();
  if (!enquiry.exists) throw new ApiError("NOT_FOUND");
  const pageSize = parsePageSize(params.pageSize);
  let query: Query<DocumentData> = db.collection("communications").where("enquiryId", "==", enquiryId)
    .orderBy("occurredAt", "desc").orderBy(FieldPath.documentId(), "desc");
  query = applyCursor(query, decodeCursor(params.cursor, "occurredAt"), "occurredAt");
  const snapshot = await query.limit(pageSize + 1).get();
  return pageResult(snapshot.docs, pageSize, "occurredAt");
}

export async function listActivity(entityType: string, entityId: string, params: { pageSize: string | null; cursor: string | null }) {
  assertRecordId(entityId);
  const pageSize = parsePageSize(params.pageSize);
  let query: Query<DocumentData> = getAdminDb().collection("activityEvents").where("entityType", "==", entityType)
    .where("entityId", "==", entityId).orderBy("occurredAt", "desc").orderBy(FieldPath.documentId(), "desc");
  query = applyCursor(query, decodeCursor(params.cursor, "occurredAt"), "occurredAt");
  const snapshot = await query.limit(pageSize + 1).get();
  return pageResult(snapshot.docs, pageSize, "occurredAt");
}

export async function getCustomer(customerId: string): Promise<Record<string, unknown> & { id: string }> {
  assertRecordId(customerId);
  const snapshot = await getAdminDb().collection("customers").doc(customerId).get();
  if (!snapshot.exists) throw new ApiError("NOT_FOUND");
  const data = snapshot.data() ?? {};
  return {
    id: snapshot.id,
    ...data,
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : null,
    updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate().toISOString() : null,
  };
}

export async function getEnquiry(enquiryId: string): Promise<Record<string, unknown> & { id: string }> {
  assertRecordId(enquiryId);
  const snapshot = await getAdminDb().collection("enquiries").doc(enquiryId).get();
  if (!snapshot.exists) throw new ApiError("NOT_FOUND");
  const data = snapshot.data() ?? {};
  return {
    id: snapshot.id,
    ...data,
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : null,
    updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate().toISOString() : null,
  };
}

export async function createCustomerCommunication(input: {
  customerId: string; data: CommunicationCreateInput; actorUid: string; requestId: string; idempotencyKey: string;
}) {
  assertRecordId(input.customerId);
  const db = getAdminDb();
  const customerRef = db.collection("customers").doc(input.customerId);
  const communicationRef = db.collection("communications").doc();
  const result = await runIdempotentTransaction({
    db, actorUid: input.actorUid, operation: `customer.communication.create:${input.customerId}`,
    idempotencyKey: input.idempotencyKey, requestId: input.requestId, payload: input.data,
    execute: async (transaction) => {
      const customer = await transaction.get(customerRef);
      if (!customer.exists || customer.get("status") !== "active") throw new ApiError("NOT_FOUND");
      const occurredAt = input.data.occurredAt
        ? Timestamp.fromDate(new Date(input.data.occurredAt))
        : Timestamp.now();
      transaction.create(communicationRef, {
        customerId: input.customerId,
        channel: input.data.channel,
        summary: input.data.summary,
        occurredAt,
        recordedAt: FieldValue.serverTimestamp(),
        recordedBy: input.actorUid,
        requestId: input.requestId,
        schemaVersion: 1,
      });
      appendActivity(transaction, {
        entityType: "customer", entityId: input.customerId, action: "customer.communication.recorded",
        summary: "Customer communication recorded", actorUid: input.actorUid, requestId: input.requestId,
      });
      return { communicationId: communicationRef.id };
    },
  });
  return { ...result.value, replayed: result.replayed };
}

export async function listCustomerCommunications(customerId: string, params: { pageSize: string | null; cursor: string | null }) {
  assertRecordId(customerId);
  const db = getAdminDb();
  const customer = await db.collection("customers").doc(customerId).get();
  if (!customer.exists) throw new ApiError("NOT_FOUND");
  const pageSize = parsePageSize(params.pageSize);
  let query: Query<DocumentData> = db.collection("communications").where("customerId", "==", customerId)
    .orderBy("occurredAt", "desc").orderBy(FieldPath.documentId(), "desc");
  query = applyCursor(query, decodeCursor(params.cursor, "occurredAt"), "occurredAt");
  const snapshot = await query.limit(pageSize + 1).get();
  return pageResult(snapshot.docs, pageSize, "occurredAt");
}
