import { describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";

describe("request identifiers", () => {
  it("generates unique UUID-shaped request identifiers", () => {
    const first = randomUUID();
    const second = randomUUID();
    expect(first).not.toBe(second);
    expect(first).toMatch(/^[0-9a-f-]{36}$/i);
  });
});
