"use client";

import { type FormEvent, useState } from "react";
import { inMemoryPersistence, sendPasswordResetEmail, setPersistence, signInWithEmailAndPassword, signOut, type Auth } from "firebase/auth";
import { useRouter } from "next/navigation";
import { getClientAuth } from "@/lib/firebase/client";
import styles from "./login-form.module.css";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  async function handlePasswordReset() {
    if (!email.trim()) {
      setError("Enter your administrator email first.");
      return;
    }
    setResetBusy(true);
    setError(null);
    setResetMessage(null);
    try {
      await sendPasswordResetEmail(getClientAuth(), email.trim());
    } catch {
      // Deliberately generic: never disclose whether an administrator account exists.
    } finally {
      setResetMessage("If an eligible administrator account exists, a password reset email will be sent.");
      setResetBusy(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    let auth: Auth | undefined;
    let sessionCreated = false;
    try {
      const csrfResponse = await fetch("/api/admin/csrf", { credentials: "same-origin", cache: "no-store" });
      if (!csrfResponse.ok) throw new Error("Secure sign-in could not be initialized.");
      const { token } = await csrfResponse.json() as { token: string };
      auth = getClientAuth();
      await setPersistence(auth, inMemoryPersistence);
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const idToken = await credential.user.getIdToken();
      const response = await fetch("/api/admin/session", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json", "x-csrf-token": token },
        body: JSON.stringify({ idToken }),
      });
      if (!response.ok) throw new Error("Administrator sign-in was rejected.");
      sessionCreated = true;
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Unable to sign in. Check your credentials or contact the owner.");
    } finally {
      if (auth) await signOut(auth).catch(() => undefined);
      setBusy(false);
      if (sessionCreated) setPassword("");
    }
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div>
        <h1 className={styles.heading}>Administrator sign in</h1>
        <p className={styles.description}>Access is limited to the two pre-approved administrator accounts.</p>
      </div>
      <label className={styles.field}>
        <span>Email</span>
        <input autoComplete="username" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
      </label>
      <label className={styles.field}>
        <span>Password</span>
        <input autoComplete="current-password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} />
      </label>
      <button className={styles.link} type="button" onClick={handlePasswordReset} disabled={resetBusy}>
        {resetBusy ? "Sending…" : "Forgot password?"}
      </button>
      {resetMessage ? <p role="status" className={styles.status}>{resetMessage}</p> : null}
      {error ? <p role="alert" className={styles.error}>{error}</p> : null}
      <button className={styles.submit} disabled={busy} type="submit">
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
