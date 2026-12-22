"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Notice } from "@/components/ui/primitives";

export function AdminLogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogout() {
    setBusy(true);
    setError(null);
    try {
      const csrfResponse = await fetch("/api/admin/csrf", { credentials: "same-origin", cache: "no-store" });
      if (!csrfResponse.ok) throw new Error("Secure sign out could not be initialized.");
      const { token } = await csrfResponse.json() as { token: string };
      const response = await fetch("/api/admin/logout", {
        method: "POST",
        credentials: "same-origin",
        headers: { "x-csrf-token": token },
      });
      if (!response.ok) throw new Error("Sign out failed.");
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
      <Button variant="secondary" type="button" onClick={handleLogout} disabled={busy}>
        {busy ? "Signing out…" : "Sign out"}
      </Button>
      {error ? <div className="mt-3"><Notice tone="error">{error}</Notice></div> : null}
    </div>
  );
}
