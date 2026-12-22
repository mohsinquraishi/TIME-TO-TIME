import type { Metadata } from "next";
import { AdminLoginForm } from "./login-form";
import styles from "./login.module.css";

export const metadata: Metadata = {
  title: "Administrator sign in",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className={styles.shell}>
      <section className={styles.card} aria-labelledby="admin-login-title">
        <p className={styles.eyebrow}>Time To Time</p>
        <h1 id="admin-login-title" className={styles.heading}>Administrator sign in</h1>
        <p className={styles.description}>Access is limited to the two pre-approved administrator accounts.</p>
        <AdminLoginForm />
      </section>
    </main>
  );
}
