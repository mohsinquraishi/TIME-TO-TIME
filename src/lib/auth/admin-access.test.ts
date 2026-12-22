import { describe, expect, it } from "vitest";
import { isActiveFullAdmin, isVerifiedAdminIdentity } from "./admin-access";

describe("administrator allowlist", () => {
  it("accepts only active full-admin records", () => {
    expect(isActiveFullAdmin({ active: true, role: "admin" })).toBe(true);
  });

  it("requires a verified token email matching the stored email", () => {
    const record = { active: true, role: "admin", email: "owner@example.com" };
    expect(isVerifiedAdminIdentity(record, "OWNER@example.com", true)).toBe(true);
    expect(isVerifiedAdminIdentity(record, "owner@example.com", false)).toBe(false);
    expect(isVerifiedAdminIdentity(record, "other@example.com", true)).toBe(false);
    expect(isVerifiedAdminIdentity(record, undefined, true)).toBe(false);
  });

  it("rejects missing, inactive and non-admin records", () => {
    expect(isActiveFullAdmin(undefined)).toBe(false);
    expect(isActiveFullAdmin({ active: false, role: "admin" })).toBe(false);
    expect(isActiveFullAdmin({ active: true, role: "staff" })).toBe(false);
    expect(isActiveFullAdmin({ active: true })).toBe(false);
  });
});
