import { Timestamp } from "firebase-admin/firestore";
import { describe, expect, it } from "vitest";
import {
  getAdminSessionVersion,
  hashSessionCookie,
  isActiveAdminSessionRecord,
} from "./session-record";

describe("administrator session record integrity", () => {
  it("stores a one-way digest rather than the raw session cookie", () => {
    const cookie = "firebase-session-cookie-secret";
    const digest = hashSessionCookie(cookie);
    expect(digest).toMatch(/^[a-f0-9]{64}$/);
    expect(digest).not.toContain(cookie);
    expect(hashSessionCookie(cookie)).toBe(digest);
  });

  it("defaults an absent session version to zero and rejects malformed versions", () => {
    expect(getAdminSessionVersion({ active: true })).toBe(0);
    expect(getAdminSessionVersion({ sessionVersion: 2 })).toBe(2);
    expect(getAdminSessionVersion({ sessionVersion: -1 })).toBeUndefined();
    expect(getAdminSessionVersion({ sessionVersion: "2" })).toBeUndefined();
    expect(getAdminSessionVersion({ sessionVersion: null })).toBeUndefined();
  });

  it("requires an active, unexpired record at the current session version", () => {
    const record = {
      active: true,
      sessionVersion: 3,
      expiresAt: Timestamp.fromMillis(10_000),
    };
    expect(isActiveAdminSessionRecord(record, 3, 9_999)).toBe(true);
    expect(isActiveAdminSessionRecord(record, 4, 9_999)).toBe(false);
    expect(isActiveAdminSessionRecord(record, 3, 10_000)).toBe(false);
    expect(isActiveAdminSessionRecord({ ...record, active: false }, 3, 9_999)).toBe(false);
  });
});
