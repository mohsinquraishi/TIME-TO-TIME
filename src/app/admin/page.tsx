import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/admin-page";
import { listFollowUpsDueSoon } from "@/lib/platform/service";
import { AdminShell } from "@/components/admin/admin-shell";
import styles from "./workspace.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard", robots: { index: false, follow: false } };

type PageProps = { searchParams: Promise<{ followUpsCursor?: string }> };

function formatBusinessDateTime(value: unknown) {
  const date = new Date(String(value));
  if (!Number.isFinite(date.getTime())) return "Invalid due date";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short",
  }).format(date);
}

export default async function AdminHomePage({ searchParams }: PageProps) {
  await requireAdminPage();
  const params = await searchParams;
  const followUps = await listFollowUpsDueSoon({
    windowDays: "7", pageSize: "25", cursor: params.followUpsCursor ?? null,
  });
  return (
    <AdminShell active="dashboard">
      <p className={styles.eyebrow}>Workspace overview</p>
      <h1 className={styles.heading}>Dashboard</h1>
      <p className={styles.description}>Manage customer records and enquiries from one protected workspace.</p>
      <section className={styles.section} aria-labelledby="follow-up-queue-heading">
        <div className={styles.sectionHeading}><h2 id="follow-up-queue-heading">Upcoming and overdue follow-ups</h2><span className={styles.meta}>Next 7 days · India time</span></div>
        {followUps.items.length ? <ul className={styles.list}>{followUps.items.map((item) => {
          const overdue = new Date(String(item.dueAt)).getTime() < Date.now();
          return <li className={styles.listItem} key={String(item.id)}>
            <div><Link href={`/admin/enquiries/${encodeURIComponent(String(item.enquiryId))}`}>{String(item.notes || "Follow-up")}</Link><div className={styles.meta}>{formatBusinessDateTime(item.dueAt)} · Assigned to {String(item.assignedAdminEmail)}</div></div>
            <span className={overdue ? styles.overdue : styles.meta}>{overdue ? "Overdue" : "Upcoming"}</span>
          </li>;
        })}</ul> : <p className={styles.empty}>No follow-ups are due or overdue in the next 7 days.</p>}
        {followUps.nextCursor ? <p className={styles.meta}><Link href={`/admin?followUpsCursor=${encodeURIComponent(followUps.nextCursor)}`}>More follow-ups</Link></p> : null}
      </section>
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
