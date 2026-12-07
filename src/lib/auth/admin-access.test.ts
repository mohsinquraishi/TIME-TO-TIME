import { describe, expect, it } from "vitest";
import { isActiveFullAdmin } from "./admin-access";

describe("administrator allowlist", () => {
  it("accepts only active full-admin records", () => {
    expect(isActiveFullAdmin({ active: true, role: "admin" })).toBe(true);
  });
  it("rejects missing, inactive and non-admin records", () => {
    expect(isActiveFullAdmin(undefined)).toBe(false);
    expect(isActiveFullAdmin({ active: false, role: "admin" })).toBe(false);
    expect(isActiveFullAdmin({ active: true, role: "staff" })).toBe(false);
    expect(isActiveFullAdmin({ active: true })).toBe(false);
  });
});
