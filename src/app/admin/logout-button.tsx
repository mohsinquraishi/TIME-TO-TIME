"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type CsrfResponse = { token?: string };

export function AdminLogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function logout() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const csrfResponse = await fetch("/api/admin/csrf", { credentials: "same-origin", cache: "no-store" });
      if (!csrfResponse.ok) throw new Error("Unable to prepare logout.");
      const csrf = await csrfResponse.json() as CsrfResponse;
      if (typeof csrf.token !== "string") throw new Error("Unable to prepare logout.");
      const response = await fetch("/api/admin/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "x-csrf-token": csrf.token },
      });
      if (!response.ok) throw new Error("Logout could not be completed.");
      const result = await response.json().catch(() => ({})) as { warning?: string };
      router.replace(result.warning ? "/admin/login?securityWarning=1" : "/admin/login");
      router.refresh();
    } catch {
      setError("Unable to complete logout. Please retry.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button type="button" onClick={logout} disabled={busy}>
        {busy ? "Signing out…" : "Sign out"}
      </button>
      {error ? <p role="alert">{error}</p> : null}
    </div>
  );
}
