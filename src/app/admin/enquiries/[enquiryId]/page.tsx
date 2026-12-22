import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/admin-page";
import { AdminShell } from "@/components/admin/admin-shell";
import { CommunicationCreateForm } from "@/components/admin/admin-forms";
import { getEnquiry, listCommunications, listActivity } from "@/lib/platform/service";
import styles from "../../workspace.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Enquiry record", robots: { index: false, follow: false } };
type PageProps = { params: Promise<{ enquiryId: string }> };

export default async function EnquiryDetailPage({ params }: PageProps) {
  await requireAdminPage();
  const { enquiryId } = await params;
  const [enquiry, communications, activity] = await Promise.all([
    getEnquiry(enquiryId), listCommunications(enquiryId), listActivity("enquiry", enquiryId),
  ]);
  const contact = enquiry.contactSnapshot as { name?: string | null; phone?: string | null } | undefined;
  return (
    <AdminShell active="enquiries">
      <p className={styles.eyebrow}><Link href="/admin/enquiries">Enquiries</Link> / Record</p>
      <h1 className={styles.heading}>{String(contact?.name || contact?.phone || "Enquiry")}</h1>
      <p className={styles.description}>{String(enquiry.source)} · {String(enquiry.status)} · {Array.isArray(enquiry.productCategories) ? enquiry.productCategories.map(String).join(", ") : ""}</p>
      <section className={styles.card}><h2>Initial requirements</h2><p>{String(enquiry.initialRequirements)}</p><p className={styles.meta}>Record ID: {enquiryId}</p></section>
      <section className={styles.section}><h2>Record communication</h2><CommunicationCreateForm enquiryId={enquiryId} /></section>
      <section className={styles.section}><h2>Communication history</h2>
        {communications.length ? <ul className={styles.list}>{communications.map((entry) => <li className={styles.listItem} key={String(entry.id)}><div><strong>{String(entry.channel)}</strong><p>{String(entry.summary)}</p></div><span className={styles.meta}>{String(entry.occurredAt ?? "")}</span></li>)}</ul> : <p className={styles.empty}>No communication recorded yet.</p>}
      </section>
      <section className={styles.section}><h2>Activity history</h2>
        {activity.length ? <ul className={styles.list}>{activity.map((event) => <li className={styles.listItem} key={String(event.id)}><span>{String(event.summary)}</span><span className={styles.meta}>{String(event.occurredAt ?? "")}</span></li>)}</ul> : <p className={styles.empty}>No activity recorded.</p>}
      </section>
    </AdminShell>
  );
}
