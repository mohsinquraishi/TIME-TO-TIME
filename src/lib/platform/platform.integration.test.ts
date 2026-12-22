import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { getAdminDb } from "@/lib/firebase/admin";
import { allocateReferenceInTransaction, assertRecordId, decodeCursor, encodeCursor, hashRequest, parsePageSize, readIdempotencyKey } from "@/lib/platform/common";
import {
  createCommunication, createCustomerCommunication, createContact, createCustomer, createEnquiry, createLocation,
  listActivity, listCommunications, listCustomerCommunications, listContacts, listCustomers, listLocations,
} from "@/lib/platform/service";
import { GET as getCustomers } from "@/app/api/admin/customers/route";
import { isPrivateObjectPath, listPrivateAttachmentMetadata, registerPrivateAttachmentMetadataInTransaction } from "@/lib/platform/attachments";

const db = getAdminDb();
const actorUid = `phase8-test-${randomUUID()}`;
afterAll(async () => {
  const collections = [
    ["customers", "createdBy"], ["customerContacts", "createdBy"],
    ["customerLocations", "createdBy"], ["enquiries", "createdBy"],
    ["communications", "recordedBy"], ["attachmentMetadata", "uploadedBy"], ["activityEvents", "actorUid"],
    ["auditEvents", "actorUid"], ["idempotencyRecords", "actorUid"],
  ] as const;
  for (const [collection, field] of collections) {
    const snapshot = await db.collection(collection).where(field, "==", actorUid).get();
    const batch = db.batch();
    snapshot.docs.forEach((document) => batch.delete(document.ref));
    if (!snapshot.empty) await batch.commit();
  }
  await db.collection("numberCounters").doc("TST_2099").delete();
});

describe("Phase 8 shared platform (Auth + Firestore emulators)", () => {
  it("denies unauthenticated private API reads before data access", async () => {
    const response = await getCustomers(new Request("http://localhost:3000/api/admin/customers"));
    expect(response.status).toBe(401);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });



  it("canonicalizes idempotency payload hashes and validates request keys", () => {
    expect(hashRequest({ b: 2, a: 1 })).toBe(hashRequest({ a: 1, b: 2 }));
    const request = new Request("https://example.test", { headers: { "idempotency-key": "phase8-test-key-0001" } });
    expect(readIdempotencyKey(request)).toBe("phase8-test-key-0001");
    expect(() => readIdempotencyKey(new Request("https://example.test"))).toThrow();
  });

  it("links an enquiry to a customer without losing its original contact snapshot", async () => {
    const customer = await createCustomer({
      data: { customerType: "business", displayName: "Linked Customer", businessName: "Linked Customer Works", primaryPhone: "+91 92222 22222" },
      actorUid, requestId: randomUUID(), idempotencyKey: `linked-customer-${randomUUID()}`,
    });
    const enquiry = await createEnquiry({
      data: {
        customerId: customer.customerId, contactName: "Person Who Called",
        contactPhone: "+91 93333 33333", source: "phone",
        productCategories: ["motor_covers"], initialRequirements: "Linked enquiry fixture.",
      },
      actorUid, requestId: randomUUID(), idempotencyKey: `linked-enquiry-${randomUUID()}`,
    });
    const saved = await db.collection("enquiries").doc(enquiry.enquiryId).get();
    expect(saved.get("customerId")).toBe(customer.customerId);
    expect(saved.get("contactSnapshot")).toEqual({ name: "Person Who Called", phone: "+91 93333 33333" });
  });

  it("validates bounded page sizes and opaque cursor contracts", () => {
    expect(parsePageSize(null)).toBe(25);
    expect(parsePageSize("100")).toBe(100);
    expect(() => parsePageSize("101")).toThrow();
    expect(() => assertRecordId("invalid/id")).toThrow();
    const cursor = { sort: "createdAt" as const, value: 1_800_000_000_000, id: "document-1" };
    expect(decodeCursor(encodeCursor(cursor), "createdAt")).toEqual(cursor);
    expect(() => decodeCursor(encodeCursor(cursor), "normalizedName")).toThrow();
    expect(() => decodeCursor("not-a-cursor", "createdAt")).toThrow();
  });

  it("searches customers by normalized name/phone and paginates deterministically", async () => {
    const created = await Promise.all(["Alpha", "Beta", "Gamma"].map((name, index) => createCustomer({
      data: {
        customerType: "individual", displayName: `Search Customer ${name} ${actorUid.slice(-6)}`,
        primaryPhone: `+91 91111 1111${index}`,
      },
      actorUid, requestId: randomUUID(), idempotencyKey: `search-customer-${randomUUID()}`,
    })));
    const first = await listCustomers({ pageSize: "1", cursor: null, q: "Search Customer", status: "active" });
    expect(first.items).toHaveLength(1);
    expect(first.hasMore).toBe(true);
    expect(first.nextCursor).toBeTruthy();
    const firstPageItem = first.items[0];
    if (!firstPageItem) throw new Error("First customer page was unexpectedly empty.");
    const second = await listCustomers({
      pageSize: "1", cursor: first.nextCursor, q: "Search Customer", status: "active",
    });
    expect(second.items).toHaveLength(1);
    const secondPageItem = second.items[0];
    if (!secondPageItem) throw new Error("Second customer page was unexpectedly empty.");
    expect(secondPageItem.id).not.toBe(firstPageItem.id);
    const phone = await listCustomers({
      pageSize: "25", cursor: null, q: "+91 91111 11110", status: "active",
    });
    const firstCustomer = created[0];
    if (!firstCustomer) throw new Error("Search fixture customer was not created.");
    expect(phone.items.map((item) => item.id)).toContain(firstCustomer.customerId);
  });

  it("creates a customer idempotently and rejects changed payload under the same key", async () => {
    const key = `customer-create-${randomUUID()}`;
    const data = { customerType: "individual" as const, displayName: "Test Customer", primaryPhone: "+91 90000 00001" };
    const first = await createCustomer({ data, actorUid, requestId: randomUUID(), idempotencyKey: key });
    const replay = await createCustomer({ data, actorUid, requestId: randomUUID(), idempotencyKey: key });
    expect(first.customerId).toBe(replay.customerId);
    expect(first.replayed).toBe(false);
    expect(replay.replayed).toBe(true);
    await expect(createCustomer({
      data: { ...data, displayName: "Different Customer" }, actorUid,
      requestId: randomUUID(), idempotencyKey: key,
    })).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("enforces one active primary contact and one active default location", async () => {
    const customer = await createCustomer({
      data: { customerType: "business", displayName: "Invariant Test", businessName: "Invariant Test Works" },
      actorUid, requestId: randomUUID(), idempotencyKey: `cust-${randomUUID()}`,
    });
    const firstContact = await createContact({
      customerId: customer.customerId,
      data: { name: "Primary One", phone: "+91 90000 00002", isPrimary: true },
      actorUid, requestId: randomUUID(), idempotencyKey: `contact-${randomUUID()}`,
    });
    const secondContact = await createContact({
      customerId: customer.customerId,
      data: { name: "Primary Two", phone: "+91 90000 00003", isPrimary: true },
      actorUid, requestId: randomUUID(), idempotencyKey: `contact-${randomUUID()}`,
    });
    const firstContactPage = await listContacts(customer.customerId, { pageSize: "1", cursor: null });
    expect(firstContactPage.nextCursor).toBeTruthy();
    const secondContactPage = await listContacts(customer.customerId, { pageSize: "1", cursor: firstContactPage.nextCursor });
    expect(secondContactPage.items).toHaveLength(1);
    const contacts = (await listContacts(customer.customerId, { pageSize: "100", cursor: null })).items;
    expect(contacts.find((item) => item.id === firstContact.contactId)?.isPrimary).toBe(false);
    expect(contacts.find((item) => item.id === secondContact.contactId)?.isPrimary).toBe(true);
    expect((await db.collection("customers").doc(customer.customerId).get()).get("primaryContactId")).toBe(secondContact.contactId);

    const firstLocation = await createLocation({
      customerId: customer.customerId,
      data: { label: "First site", locationType: "site", city: "Hyderabad", isDefault: true },
      actorUid, requestId: randomUUID(), idempotencyKey: `location-${randomUUID()}`,
    });
    const secondLocation = await createLocation({
      customerId: customer.customerId,
      data: { label: "Second site", locationType: "site", area: "Test Area", isDefault: true },
      actorUid, requestId: randomUUID(), idempotencyKey: `location-${randomUUID()}`,
    });
    const firstLocationPage = await listLocations(customer.customerId, { pageSize: "1", cursor: null });
    expect(firstLocationPage.nextCursor).toBeTruthy();
    const secondLocationPage = await listLocations(customer.customerId, { pageSize: "1", cursor: firstLocationPage.nextCursor });
    expect(secondLocationPage.items).toHaveLength(1);
    const locations = (await listLocations(customer.customerId, { pageSize: "100", cursor: null })).items;
    expect(locations.find((item) => item.id === firstLocation.locationId)?.isDefault).toBe(false);
    expect(locations.find((item) => item.id === secondLocation.locationId)?.isDefault).toBe(true);
    expect((await db.collection("customers").doc(customer.customerId).get()).get("primaryLocationId")).toBe(secondLocation.locationId);
  });

  it("preserves unlinked enquiry contact details and records append-only communications", async () => {
    const enquiry = await createEnquiry({
      data: {
        contactName: "Walk-in Test", contactPhone: "+91 90000 00004",
        source: "walk_in", productCategories: ["stencils"], initialRequirements: "Test requirement only.",
      },
      actorUid, requestId: randomUUID(), idempotencyKey: `enquiry-${randomUUID()}`,
    });
    const saved = await db.collection("enquiries").doc(enquiry.enquiryId).get();
    expect(saved.get("contactSnapshot")).toEqual({ name: "Walk-in Test", phone: "+91 90000 00004" });
    const communication = await createCommunication({
      enquiryId: enquiry.enquiryId,
      data: { channel: "phone", summary: "Discussed test requirements." },
      actorUid, requestId: randomUUID(), idempotencyKey: `communication-${randomUUID()}`,
    });
    const history = (await listCommunications(enquiry.enquiryId, { pageSize: "100", cursor: null })).items;
    expect(history.map((entry) => entry.id)).toContain(communication.communicationId);
    const activityPage = await listActivity("enquiry", enquiry.enquiryId, { pageSize: "1", cursor: null });
    expect(activityPage.nextCursor).toBeTruthy();
    const activity = (await listActivity("enquiry", enquiry.enquiryId, { pageSize: "100", cursor: null })).items;
    expect(activity.length).toBeGreaterThanOrEqual(2);
    const audit = await db.collection("auditEvents").where("entityId", "==", enquiry.enquiryId).get();
    expect(audit.size).toBeGreaterThanOrEqual(2);
  });



  it("records customer-only communications without requiring an enquiry", async () => {
    const customer = await createCustomer({
      data: { customerType: "individual", displayName: "Communication Customer" },
      actorUid, requestId: randomUUID(), idempotencyKey: `customer-communication-owner-${randomUUID()}`,
    });
    const created = await createCustomerCommunication({
      customerId: customer.customerId,
      data: { channel: "phone", summary: "Customer called with a general question." },
      actorUid, requestId: randomUUID(), idempotencyKey: `customer-communication-${randomUUID()}`,
    });
    await createCustomerCommunication({
      customerId: customer.customerId,
      data: { channel: "whatsapp", summary: "Customer sent a follow-up message." },
      actorUid, requestId: randomUUID(), idempotencyKey: `customer-communication-${randomUUID()}`,
    });
    const firstPage = await listCustomerCommunications(customer.customerId, { pageSize: "1", cursor: null });
    expect(firstPage.nextCursor).toBeTruthy();
    const secondPage = await listCustomerCommunications(customer.customerId, { pageSize: "1", cursor: firstPage.nextCursor });
    expect(secondPage.items).toHaveLength(1);
    const history = (await listCustomerCommunications(customer.customerId, { pageSize: "100", cursor: null })).items;
    expect(history.map((entry) => entry.id)).toContain(created.communicationId);
    expect(history[0]).toMatchObject({ customerId: customer.customerId, channel: "phone" });
  });

  it("keeps attachment metadata private and never returns storage object paths", async () => {
    const customer = await createCustomer({
      data: { customerType: "individual", displayName: "Attachment Owner" },
      actorUid, requestId: randomUUID(), idempotencyKey: `attachment-owner-${randomUUID()}`,
    });
    const objectId = randomUUID().replace(/-/g, "");
    const storageObjectPath = `private/customer/${customer.customerId}/${objectId}`;
    expect(isPrivateObjectPath(storageObjectPath, "customer", customer.customerId)).toBe(true);
    expect(isPrivateObjectPath(`private/customer/${customer.customerId}/../public/file`, "customer", customer.customerId)).toBe(false);
    await db.runTransaction(async (transaction) => {
      const parent = await transaction.get(db.collection("customers").doc(customer.customerId));
      expect(parent.exists).toBe(true);
      await registerPrivateAttachmentMetadataInTransaction(transaction, {
        ownerType: "customer", ownerId: customer.customerId,
        originalName: "reference.pdf", contentType: "application/pdf", sizeBytes: 1024,
        storageObjectPath,
      }, actorUid, randomUUID());
    });
    const metadata = await listPrivateAttachmentMetadata("customer", customer.customerId, { pageSize: "25", cursor: null });
    expect(metadata.items).toHaveLength(1);
    expect(metadata.items[0]).not.toHaveProperty("storageObjectPath");
    expect(metadata.items[0]).toMatchObject({ originalName: "reference.pdf", access: "admin_only", status: "private" });
  });

  it("allocates unique sequential references under concurrent transactions", async () => {
    const references = await Promise.all(Array.from({ length: 4 }, () =>
      db.runTransaction((transaction) => allocateReferenceInTransaction(db, transaction, "TST", 2099)),
    ));
    expect(new Set(references).size).toBe(4);
    expect(references.map((value) => Number(value.slice(-3))).sort((a, b) => a - b))
      .toEqual(Array.from({ length: 4 }, (_, index) => index + 1));
  });

  it("writes activity and audit records with server attribution", async () => {
    const created = await createCustomer({
      data: { customerType: "individual", displayName: "Audit Test" },
      actorUid, requestId: randomUUID(), idempotencyKey: `audit-${randomUUID()}`,
    });
    const activity = (await listActivity("customer", created.customerId, { pageSize: "25", cursor: null })).items;
    expect(activity.some((event) => event.action === "customer.created" && event.actorUid === actorUid)).toBe(true);
    const audit = await db.collection("auditEvents").where("entityId", "==", created.customerId).get();
    expect(audit.docs.some((event) => event.get("action") === "customer.created" && event.get("actorUid") === actorUid)).toBe(true);
  });
});
