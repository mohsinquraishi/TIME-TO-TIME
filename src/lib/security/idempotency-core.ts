import { createHash } from "node:crypto";

type CanonicalValue = null | boolean | number | string | CanonicalValue[] | { [key: string]: CanonicalValue };

function normalize(value: unknown): CanonicalValue {
  if (value === null || typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new TypeError("Idempotency payload numbers must be finite");
    return value;
  }
  if (Array.isArray(value)) return value.map(normalize);
  if (typeof value === "object") {
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) {
      throw new TypeError("Idempotency payloads must contain only plain JSON objects");
    }
    const result: Record<string, CanonicalValue> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      const child = (value as Record<string, unknown>)[key];
      if (child === undefined) throw new TypeError("Idempotency payloads cannot contain undefined values");
      result[key] = normalize(child);
    }
    return result;
  }
  throw new TypeError("Idempotency payload must be JSON-compatible");
}

export function canonicalJson(value: unknown): string {
  return JSON.stringify(normalize(value));
}

export function hashIdempotencyKey(scope: string, key: string): string {
  if (!scope.trim() || scope.length > 128 || !key.trim() || key.length > 256) {
    throw new TypeError("Idempotency scope/key is missing or too long");
  }
  return createHash("sha256").update(scope).update("\0").update(key).digest("hex");
}

export function hashIdempotencyPayload(payload: unknown): string {
  return createHash("sha256").update(canonicalJson(payload)).digest("hex");
}
