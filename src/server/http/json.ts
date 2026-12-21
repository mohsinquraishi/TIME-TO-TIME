import { assertServerRuntime } from "../runtime";
import { ApiError } from "./errors";

assertServerRuntime();

export type RuntimeSchema<T> = {
  safeParse(value: unknown):
    | { success: true; data: T }
    | { success: false; error?: unknown };
};

export type JsonBodyOptions = Readonly<{
  maxBytes?: number;
}>;

export const DEFAULT_JSON_BODY_LIMIT_BYTES = 64 * 1024;
export const MAX_JSON_BODY_LIMIT_BYTES = 1024 * 1024;

/**
 * Reads a JSON request with an enforced byte limit, then validates the parsed
 * value with a runtime schema (including a Zod-compatible safeParse contract).
 */
export async function readJsonBody<T>(
  request: Request,
  schema: RuntimeSchema<T>,
  options: JsonBodyOptions = {},
): Promise<T> {
  const maxBytes = options.maxBytes ?? DEFAULT_JSON_BODY_LIMIT_BYTES;
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 1 || maxBytes > MAX_JSON_BODY_LIMIT_BYTES) {
    throw new TypeError("JSON body limit must be between 1 byte and 1 MiB.");
  }

  const mediaType = request.headers.get("content-type")?.split(";", 1)[0]?.trim().toLowerCase();
  if (mediaType !== "application/json") {
    throw new ApiError("UNSUPPORTED_MEDIA_TYPE");
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength !== null) {
    if (!/^\d+$/.test(contentLength)) {
      throw new ApiError("INVALID_REQUEST");
    }
    const declaredLength = Number(contentLength);
    if (!Number.isSafeInteger(declaredLength)) {
      throw new ApiError("INVALID_REQUEST");
    }
    if (declaredLength > maxBytes) {
      throw new ApiError("PAYLOAD_TOO_LARGE");
    }
  }

  if (!request.body) {
    throw new ApiError("INVALID_JSON");
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;

      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        throw new ApiError("PAYLOAD_TOO_LARGE");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new ApiError("INVALID_JSON");
  }

  let value: unknown;
  try {
    value = JSON.parse(text) as unknown;
  } catch {
    throw new ApiError("INVALID_JSON");
  }

  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new ApiError("VALIDATION_FAILED");
  }

  return parsed.data;
}
