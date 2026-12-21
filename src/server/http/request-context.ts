import { randomUUID } from "node:crypto";
import { assertServerRuntime } from "../runtime";

assertServerRuntime();

export type RequestContext = Readonly<{
  requestId: string;
  receivedAt: string;
}>;

/**
 * Always create correlation IDs on the server. Do not trust a caller-supplied
 * X-Request-ID as an authoritative identifier.
 */
export function createRequestContext(now: Date = new Date()): RequestContext {
  return {
    requestId: randomUUID(),
    receivedAt: now.toISOString(),
  };
}
