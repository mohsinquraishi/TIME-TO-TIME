"use client";

import { useRef } from "react";

export function useIdempotencyKey() {
  const current = useRef<{ signature: string; key: string } | null>(null);
  return {
    forPayload(payload: unknown) {
      const signature = JSON.stringify(payload);
      if (signature === undefined) throw new Error("Request payload is not serializable.");
      if (!current.current || current.current.signature !== signature) {
        current.current = { signature, key: crypto.randomUUID() };
      }
      return current.current.key;
    },
    clear() { current.current = null; },
  };
}

export async function submitAdminMutation(path: string, method: "POST" | "PATCH", payload: unknown, idempotencyKey = crypto.randomUUID()) {
  const csrfResponse = await fetch("/api/admin/csrf", { credentials: "same-origin", cache: "no-store" });
  if (!csrfResponse.ok) throw new Error("Secure request could not be initialized. Refresh and retry.");
  const csrf = await csrfResponse.json() as { token?: string };
  if (!csrf.token) throw new Error("Secure request could not be initialized. Refresh and retry.");
  const response = await fetch(path, {
    method,
    credentials: "same-origin",
    cache: "no-store",
    headers: {
      "content-type": "application/json",
      "x-csrf-token": csrf.token,
      "idempotency-key": idempotencyKey,
    },
    body: JSON.stringify(payload),
  });
  const result = await response.json() as { data?: unknown; error?: { message?: string } };
  if (!response.ok) throw new Error(result.error?.message ?? "The request could not be completed.");
  return result.data;
}
