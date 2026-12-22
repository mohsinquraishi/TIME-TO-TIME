"use client";

import { type FormEvent, useState } from "react";
import { inMemoryPersistence, sendPasswordResetEmail, setPersistence, signInWithEmailAndPassword, signOut, type Auth } from "firebase/auth";
import { useRouter } from "next/navigation";
import { Button, Notice, TextField } from "@/components/ui/primitives";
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
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Unable to sign in. Check your credentials or contact the owner.");
    } finally {
      if (auth) await signOut(auth).catch(() => undefined);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div>
        <h1 className={styles.heading}>Administrator sign in</h1>
        <p className={styles.description}>Access is limited to the two pre-approved administrator accounts.</p>
      </div>
      <TextField id="admin-email" label="Email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
      <TextField id="admin-password" label="Password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
      <Button variant="tertiary" size="sm" type="button" disabled={resetBusy} onClick={handlePasswordReset} className={styles.reset}>
        {resetBusy ? "Sending…" : "Forgot password?"}
      </Button>
      {resetMessage ? <Notice tone="info">{resetMessage}</Notice> : null}
      {error ? <Notice tone="error">{error}</Notice> : null}
      <Button type="submit" disabled={busy} className={styles.submit}>{busy ? "Signing in…" : "Sign in"}</Button>
    </form>
  );
}
