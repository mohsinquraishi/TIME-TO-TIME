import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/admin-page";
import { AdminShell } from "@/components/admin/admin-shell";
import { CommunicationCreateForm } from "@/components/admin/admin-forms";
import { getEnquiry, listCommunications, listActivity } from "@/lib/platform/service";
import { listPrivateAttachmentMetadata } from "@/lib/platform/attachments";
import styles from "../../workspace.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Enquiry record", robots: { index: false, follow: false } };
type PageProps = {
  params: Promise<{ enquiryId: string }>;
  searchParams: Promise<{ communicationsCursor?: string; activityCursor?: string; attachmentsCursor?: string }>;
};

export default async function EnquiryDetailPage({ params, searchParams }: PageProps) {
  await requireAdminPage();
  const { enquiryId } = await params;
  const cursors = await searchParams;
  const [enquiry, communications, activity, attachments] = await Promise.all([
    getEnquiry(enquiryId),
    listCommunications(enquiryId, { pageSize: "25", cursor: cursors.communicationsCursor ?? null }),
    listActivity("enquiry", enquiryId, { pageSize: "25", cursor: cursors.activityCursor ?? null }),
    listPrivateAttachmentMetadata("enquiry", enquiryId, { pageSize: "25", cursor: cursors.attachmentsCursor ?? null }),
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
        {communications.items.length ? <ul className={styles.list}>{communications.items.map((entry) => <li className={styles.listItem} key={String(entry.id)}><div><strong>{String(entry.channel)}</strong><p>{String(entry.summary)}</p></div><span className={styles.meta}>{String(entry.occurredAt ?? "")}</span></li>)}</ul> : <p className={styles.empty}>No communication recorded yet.</p>}
      </section>
      {communications.nextCursor ? <p className={styles.meta}><Link href={`/admin/enquiries/${encodeURIComponent(enquiryId)}?communicationsCursor=${encodeURIComponent(communications.nextCursor)}`}>More communications</Link></p> : null}
      <section className={styles.section}><h2>Activity history</h2>
        {activity.items.length ? <ul className={styles.list}>{activity.items.map((event) => <li className={styles.listItem} key={String(event.id)}><span>{String(event.summary)}</span><span className={styles.meta}>{String(event.occurredAt ?? "")}</span></li>)}</ul> : <p className={styles.empty}>No activity recorded.</p>}
        {activity.nextCursor ? <p className={styles.meta}><Link href={`/admin/enquiries/${encodeURIComponent(enquiryId)}?activityCursor=${encodeURIComponent(activity.nextCursor)}`}>More activity</Link></p> : null}
      </section>
      <section className={styles.section}><h2>Private attachment metadata</h2>
        {attachments.items.length ? <ul className={styles.list}>{attachments.items.map((attachment) => <li className={styles.listItem} key={String(attachment.id)}><span>{String(attachment.originalName)}</span><span className={styles.meta}>{String(attachment.status)} · {String(attachment.sizeBytes)} bytes</span></li>)}</ul> : <p className={styles.empty}>No attachment metadata recorded. Uploads are not enabled in this phase.</p>}
        {attachments.nextCursor ? <p className={styles.meta}><Link href={`/admin/enquiries/${encodeURIComponent(enquiryId)}?attachmentsCursor=${encodeURIComponent(attachments.nextCursor)}`}>More attachments</Link></p> : null}
      </section>
    </AdminShell>
  );
}
