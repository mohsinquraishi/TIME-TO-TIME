import { describe, expect, it } from "vitest";
import { createRequestId } from "./request-id";

describe("request identifiers", () => {
  it("generates unique UUID-shaped request identifiers", () => {
    const first = createRequestId();
    const second = createRequestId();
    expect(first).not.toBe(second);
    expect(first).toMatch(/^[0-9a-f-]{36}$/i);
  });
});
