import { readFile } from "node:fs/promises";
import { afterAll, beforeAll, describe, it } from "vitest";
import { assertFails, initializeTestEnvironment, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore";

const projectId = "demo-time-to-time";
const privateCollections = [
  "admins", "customers", "customerLocations", "enquiries", "orders", "quotes",
  "invoices", "payments", "refunds", "expenses", "auditEvents",
  "numberCounters", "idempotencyRecords", "products", "mediaAssets",
];
let testEnv: RulesTestEnvironment | undefined;

beforeAll(async () => {
  const rules = await readFile("firestore.rules", "utf8");
  testEnv = await initializeTestEnvironment({ projectId, firestore: { rules } });
});

afterAll(async () => {
  await testEnv?.cleanup();
});

describe("default-deny Firestore rules", () => {
  it("denies unauthenticated reads and writes across private collections", async () => {
    const db = testEnv!.unauthenticatedContext().firestore();
    for (const name of privateCollections) {
      await assertFails(getDoc(doc(db, name, "sample")));
      await assertFails(setDoc(doc(db, name, "sample"), { unauthorized: true }));
    }
    await assertFails(getDoc(doc(db, "admins", "sample", "sessions", "session-hash")));
    await assertFails(getDoc(doc(db, "admins", "sample", "securityRateLimits", "sessionExchange")));
  });

  it("denies authenticated non-admin reads, writes and queries", async () => {
    const db = testEnv!.authenticatedContext("ordinary-user").firestore();
    for (const name of privateCollections) {
      await assertFails(getDoc(doc(db, name, "sample")));
      await assertFails(setDoc(doc(db, name, "sample"), { unauthorized: true }));
    }
    await assertFails(getDocs(collection(db, "customers")));
    await assertFails(getDoc(doc(db, "admins", "ordinary-user", "securityRateLimits", "sessionExchange")));
    await assertFails(getDoc(doc(db, "admins", "ordinary-user", "sessions", "session-hash")));
  });

  it("denies client access even when token claims look privileged", async () => {
    const db = testEnv!.authenticatedContext("claimed-admin", { admin: true, role: "admin" }).firestore();
    for (const name of privateCollections) {
      await assertFails(getDoc(doc(db, name, "sample")));
      await assertFails(setDoc(doc(db, name, "sample"), { unauthorized: true }));
    }
    await assertFails(getDoc(doc(db, "admins", "claimed-admin", "securityRateLimits", "sessionExchange")));
    await assertFails(getDoc(doc(db, "admins", "claimed-admin", "sessions", "session-hash")));
  });
});
