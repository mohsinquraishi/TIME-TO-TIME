"use client";

import { useState, type FormEvent } from "react";
import {
  inMemoryPersistence,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { useRouter } from "next/navigation";
import { getClientAuth } from "@/lib/firebase/client";
import styles from "./login.module.css";

type CsrfResponse = { token?: string };

async function fetchCsrfToken(): Promise<string> {
  const response = await fetch("/api/admin/csrf", { credentials: "same-origin", cache: "no-store" });
  if (!response.ok) throw new Error("Unable to initialize secure sign-in.");
  const body = await response.json() as CsrfResponse;
  if (typeof body.token !== "string") throw new Error("Unable to initialize secure sign-in.");
  return body.token;
}

export function AdminLoginForm({ securityWarning = false }: { securityWarning?: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(securityWarning ? "You are signed out. The security event could not be recorded; please notify the owner." : null);
  const [busy, setBusy] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);

  async function handlePasswordReset() {
    const normalizedEmail = email.trim();
    if (!normalizedEmail) {
      setError("Enter your administrator email address first.");
      return;
    }
    setResetBusy(true);
    setError(null);
    setMessage(null);
    try {
      await sendPasswordResetEmail(getClientAuth(), normalizedEmail);
    } catch {
      // The response remains identical for existing and non-existing addresses.
    } finally {
      setMessage("If an eligible administrator account exists, password-reset instructions will be sent.");
      setResetBusy(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    setMessage(null);
    let auth: ReturnType<typeof getClientAuth> | undefined;
    try {
      const csrfToken = await fetchCsrfToken();
      auth = getClientAuth();
      await setPersistence(auth, inMemoryPersistence);
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const idToken = await credential.user.getIdToken();
      const response = await fetch("/api/admin/session", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "content-type": "application/json", "x-csrf-token": csrfToken },
        body: JSON.stringify({ idToken }),
      });
      if (!response.ok) throw new Error("Sign-in was rejected.");
      await signOut(auth).catch(() => undefined);
      router.replace("/admin");
      router.refresh();
    } catch {
      if (auth) await signOut(auth).catch(() => undefined);
      setPassword("");
      setError("Unable to sign in. Check your details or contact the owner.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label className={styles.label} htmlFor="admin-email">Email address</label>
      <input
        className={styles.input}
        id="admin-email"
        name="email"
        type="email"
        autoComplete="username"
        inputMode="email"
        maxLength={254}
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        disabled={busy}
      />
      <label className={styles.label} htmlFor="admin-password">Password</label>
      <input
        className={styles.input}
        id="admin-password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        disabled={busy}
      />
      {error ? <p className={styles.error} role="alert">{error}</p> : null}
      {message ? <p className={styles.message} role="status">{message}</p> : null}
      <button className={styles.submit} type="submit" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
      <button className={styles.reset} type="button" onClick={handlePasswordReset} disabled={busy || resetBusy}>
        {resetBusy ? "Sending…" : "Forgot password?"}
      </button>
    </form>
  );
}
