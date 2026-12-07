"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogout() {
    setBusy(true);
    setError(null);
    try {
      const csrfResponse = await fetch("/api/admin/csrf", { credentials: "same-origin", cache: "no-store" });
      if (!csrfResponse.ok) throw new Error("Unable to initialize secure sign out.");
      const { token } = (await csrfResponse.json()) as { token: string };
      const response = await fetch("/api/admin/logout", {
        method: "POST",
        credentials: "same-origin",
        headers: { "x-csrf-token": token },
      });
      if (!response.ok) throw new Error("Unable to sign out. Please retry.");
      router.replace("/admin/login");
      router.refresh();
    } catch {
      setError("Unable to sign out. Please retry.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-8">
      <button type="button" onClick={handleLogout} disabled={busy} className="rounded-lg border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-semibold disabled:opacity-60">
        {busy ? "Signing out…" : "Sign out"}
      </button>
      {error ? <p role="alert" className="mt-2 text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
