import { readFile } from "node:fs/promises";
import { afterAll, beforeAll, describe, it } from "vitest";
import { assertFails, initializeTestEnvironment, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc } from "firebase/firestore";

const projectId = "demo-time-to-time";
let testEnv: RulesTestEnvironment | undefined;

function getTestEnv(): RulesTestEnvironment {
  if (!testEnv) throw new Error("Firestore rules test environment was not initialized");
  return testEnv;
}

beforeAll(async () => {
  const rules = await readFile("firestore.rules", "utf8");
  testEnv = await initializeTestEnvironment({
    projectId,
    firestore: { rules },
  });
});

afterAll(async () => {
  await testEnv?.cleanup();
});

describe("default-deny Firestore rules", () => {
  it("denies unauthenticated reads and writes", async () => {
    const db = getTestEnv().unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(db, "customers", "sample")));
    await assertFails(setDoc(doc(db, "customers", "sample"), { name: "Not allowed" }));
  });

  it("denies authenticated non-admin reads and writes", async () => {
    const db = getTestEnv().authenticatedContext("ordinary-user").firestore();
    await assertFails(getDoc(doc(db, "orders", "sample")));
    await assertFails(setDoc(doc(db, "orders", "sample"), { status: "not-allowed" }));
  });

  it("denies direct client access even when token claims look privileged", async () => {
    const db = getTestEnv().authenticatedContext("claimed-admin", { admin: true }).firestore();
    await assertFails(getDoc(doc(db, "admins", "claimed-admin")));
    await assertFails(setDoc(doc(db, "payments", "sample"), { amount: 1 }));
  });
});
