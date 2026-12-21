/**
 * Runtime guard for modules that must never execute in a browser.
 *
 * The CI import-graph check is the primary static enforcement. This guard is
 * defence in depth for accidental runtime inclusion.
 */
export function assertServerRuntime(): void {
  if (typeof window !== "undefined") {
    throw new Error("A server-only module was loaded in a browser runtime.");
  }
}
