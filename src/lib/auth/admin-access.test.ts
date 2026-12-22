import { describe, expect, it } from "vitest";
import { canAccessAdmin, isActiveFullAdmin, isVerifiedAdminIdentity } from "./admin-access";

describe("administrator allowlist checks", () => {
  const active = { active: true, role: "admin", email: "owner@example.test" };

  it("allows only an active full administrator with a verified matching email", () => {
    expect(canAccessAdmin(active, "OWNER@example.test", true)).toBe(true);
  });

  it("rejects missing, inactive and non-admin records", () => {
    expect(isActiveFullAdmin(undefined)).toBe(false);
    expect(isActiveFullAdmin({ ...active, active: false })).toBe(false);
    expect(isActiveFullAdmin({ ...active, role: "viewer" })).toBe(false);
  });

  it("rejects unverified, missing and mismatched identities", () => {
    expect(isVerifiedAdminIdentity(active, "owner@example.test", false)).toBe(false);
    expect(isVerifiedAdminIdentity(active, undefined, true)).toBe(false);
    expect(isVerifiedAdminIdentity(active, "other@example.test", true)).toBe(false);
  });

  it("rejects malformed records", () => {
    expect(canAccessAdmin({ active: "true", role: "admin", email: "owner@example.test" }, "owner@example.test", true)).toBe(false);
    expect(canAccessAdmin({ active: true, role: "admin", email: "" }, "owner@example.test", true)).toBe(false);
  });
});
