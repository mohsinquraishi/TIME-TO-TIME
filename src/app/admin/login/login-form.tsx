"use client";

import { type FormEvent, useState } from "react";
import { inMemoryPersistence, setPersistence, signInWithEmailAndPassword, signOut, type Auth } from "firebase/auth";
import { useRouter } from "next/navigation";
import { getClientAuth } from "@/lib/firebase/client";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    let auth: Auth | null = null;
    try {
      const csrfResponse = await fetch("/api/admin/csrf", { credentials: "same-origin" });
      if (!csrfResponse.ok) throw new Error("Unable to initialize secure sign-in.");
      const { token } = (await csrfResponse.json()) as { token: string };
      auth = getClientAuth();
      await setPersistence(auth, inMemoryPersistence);
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const idToken = await credential.user.getIdToken();
      const sessionResponse = await fetch("/api/admin/session", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json", "x-csrf-token": token },
        body: JSON.stringify({ idToken }),
      });
      if (!sessionResponse.ok) {
        const result = (await sessionResponse.json().catch(() => ({}))) as { error?: string };
        throw new Error(result.error ?? "Administrator sign-in was rejected.");
      }
      router.replace("/admin");
      router.refresh();
    } catch (cause) {
      setError("Unable to sign in. Check your credentials or contact the owner.");
    } finally {
      if (auth) await signOut(auth).catch(() => undefined);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md space-y-5 rounded-2xl border border-[var(--color-border)] bg-white p-7 shadow-sm">
      <div>
        <h1 className="text-2xl font-semibold">Administrator sign in</h1>
        <p className="mt-2 text-sm text-[var(--color-muted)]">Access is limited to the two pre-approved administrator accounts.</p>
      </div>
      <label className="block space-y-2 text-sm font-medium">
        Email
        <input autoComplete="username" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-lg border border-[var(--color-border)] px-3 py-3 outline-none focus:border-[var(--color-brand)]" />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        Password
        <input autoComplete="current-password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-lg border border-[var(--color-border)] px-3 py-3 outline-none focus:border-[var(--color-brand)]" />
      </label>
      {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
      <button disabled={busy} type="submit" className="w-full rounded-lg bg-[var(--color-brand)] px-4 py-3 font-semibold text-white disabled:opacity-60">
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
