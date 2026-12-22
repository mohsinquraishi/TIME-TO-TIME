import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/admin-page";
import { AdminShell } from "@/components/admin/admin-shell";
import styles from "./workspace.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard", robots: { index: false, follow: false } };

export default async function AdminHomePage() {
  await requireAdminPage();
  return (
    <AdminShell active="dashboard">
      <p className={styles.eyebrow}>Workspace overview</p>
      <h1 className={styles.heading}>Dashboard</h1>
      <p className={styles.description}>Manage customer records and enquiries from one protected workspace.</p>
      <div className={styles.cards}>
        <section className={styles.card}>
          <h2>Customers</h2>
          <p>Maintain customer details, contacts and saved locations.</p>
          <Link href="/admin/customers">Open customers</Link>
        </section>
        <section className={styles.card}>
          <h2>Enquiries</h2>
          <p>Record incoming requirements and keep communication history.</p>
          <Link href="/admin/enquiries">Open enquiries</Link>
        </section>
      </div>
      <p className={styles.note}>Only Phase 8 modules are enabled. Quotations, orders, finance, media and DTP will be introduced in their approved phases.</p>
    </AdminShell>
  );
}
