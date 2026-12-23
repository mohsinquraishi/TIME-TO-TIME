import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/admin-page";
import { AdminShell } from "@/components/admin/admin-shell";
import { ContactCreateForm, LocationCreateForm, CommunicationCreateForm } from "@/components/admin/admin-forms";
import { getCustomer, listContacts, listLocations, listActivity, listCustomerCommunications } from "@/lib/platform/service";
import { listPrivateAttachmentMetadata } from "@/lib/platform/attachments";
import { findCustomerDuplicates,previewCustomerMerge } from "@/lib/operations/service";
import { CustomerMergeForm } from "@/components/admin/operations-forms";
import styles from "../../workspace.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Customer record", robots: { index: false, follow: false } };
type PageProps = {
  params: Promise<{ customerId: string }>;
  searchParams: Promise<{ contactsCursor?: string; locationsCursor?: string; communicationsCursor?: string; activityCursor?: string; attachmentsCursor?: string }>;
};

export default async function CustomerDetailPage({ params, searchParams }: PageProps) {
  await requireAdminPage();
  const { customerId } = await params;
  const cursors = await searchParams;
  const [customer, contacts, locations, activity, communications, attachments] = await Promise.all([
    getCustomer(customerId),
    listContacts(customerId, { pageSize: "25", cursor: cursors.contactsCursor ?? null }),
    listLocations(customerId, { pageSize: "25", cursor: cursors.locationsCursor ?? null }),
    listActivity("customer", customerId, { pageSize: "25", cursor: cursors.activityCursor ?? null }),
    listCustomerCommunications(customerId, { pageSize: "25", cursor: cursors.communicationsCursor ?? null }),
    listPrivateAttachmentMetadata("customer", customerId, { pageSize: "25", cursor: cursors.attachmentsCursor ?? null }),
  ]);
  const duplicates = await findCustomerDuplicates(customerId);\n  const mergePreviews = await Promise.all(duplicates.candidates.map((candidate) => previewCustomerMerge(candidate.id, customerId)));
  return (
    <AdminShell active="customers">
      <p className={styles.eyebrow}><Link href="/admin/customers">Customers</Link> / Record</p>
      <h1 className={styles.heading}>{String(customer.displayName)}</h1>
      <p className={styles.description}>{String(customer.customerType)} · {String(customer.status)} · {typeof customer.primaryPhone === "string" ? customer.primaryPhone : "No primary phone"}</p>
      <div className={styles.cards}>
        <section className={styles.card}><h2>Customer details</h2>
          <p>{typeof customer.businessName === "string" ? customer.businessName : "No business name recorded"}</p>
          <p>{typeof customer.email === "string" ? customer.email : "No email recorded"}</p>
          <p className={styles.meta}>Customer number: {String(customer.customerNumber??"Not assigned before the 2027 start date")}</p><p className={styles.meta}>Internal record ID: {customerId}</p>
        </section>
        <section className={styles.card}><h2>Activity history</h2>
          {activity.items.length ? <ul className={styles.list}>{activity.items.map((event) => <li key={String(event.id)} className={styles.listItem}><span>{String(event.summary)}</span><span className={styles.meta}>{String(event.occurredAt ?? "")}</span></li>)}</ul> : <p className={styles.empty}>No activity recorded.</p>}
        </section>
      </div>

      <section className={styles.section}><h2>Record customer communication</h2><CommunicationCreateForm customerId={customerId} /></section>
      <section className={styles.section}><h2>Communication history</h2>
        {communications.items.length ? <ul className={styles.list}>{communications.items.map((entry) => <li className={styles.listItem} key={String(entry.id)}><div><strong>{String(entry.channel)}</strong><p>{String(entry.summary)}</p></div><span className={styles.meta}>{String(entry.occurredAt ?? "")}</span></li>)}</ul> : <p className={styles.empty}>No communication recorded yet.</p>}
        {communications.nextCursor ? <p className={styles.meta}><Link href={`/admin/customers/${encodeURIComponent(customerId)}?communicationsCursor=${encodeURIComponent(communications.nextCursor)}`}>More communications</Link></p> : null}
      </section>
      {activity.nextCursor ? <p className={styles.meta}><Link href={`/admin/customers/${encodeURIComponent(customerId)}?activityCursor=${encodeURIComponent(activity.nextCursor)}`}>More activity</Link></p> : null}
      <section className={styles.section}><h2>Possible duplicate records</h2><p className={styles.meta}>Candidates are advisory only. Review both records before any merge. Merging is irreversible and preserves the source as a tombstone.</p>{duplicates.candidates.length?<ul className={styles.list}>{duplicates.candidates.map(candidate=><li className={styles.listItem} key={candidate.id}><div><strong>{candidate.displayName}</strong><div className={styles.meta}>{candidate.primaryPhone??"No phone"} · Match: {candidate.reasons.join(", ")}</div><p className={styles.meta}>Candidate ID: {candidate.id}</p></div>{(() => { const preview = mergePreviews.find((entry) => entry.sourceCustomerId === candidate.id); return preview?.canMerge ? <div><p className={styles.meta}>Related records to repoint: {preview.relatedRecordCount} · {Object.entries(preview.counts).map(([name,count]) => name + " " + count).join(" · ")}</p><CustomerMergeForm sourceCustomerId={candidate.id} targetCustomerId={customerId}/></div> : <p className={styles.meta}>Merge blocked: {preview?.relatedRecordCount ?? "unknown"} related records or inactive/merged customer. Review required.</p>; })()}</li>)}</ul>:<p className={styles.empty}>No exact normalized name or phone matches found.</p>}</section>

      <section className={styles.section}><h2>Contacts</h2><ContactCreateForm customerId={customerId} />
        {contacts.items.length ? <ul className={styles.list}>{contacts.items.map((contact) => <li className={styles.listItem} key={String(contact.id)}><div><strong>{String(contact.name)}</strong><div className={styles.meta}>{String(contact.phone)} · {contact.isPrimary ? "Primary" : "Additional"}</div></div></li>)}</ul> : <p className={styles.empty}>No contacts recorded.</p>}
        {contacts.nextCursor ? <p className={styles.meta}><Link href={`/admin/customers/${encodeURIComponent(customerId)}?contactsCursor=${encodeURIComponent(contacts.nextCursor)}`}>More contacts</Link></p> : null}
      </section>
      <section className={styles.section}><h2>Saved locations</h2><LocationCreateForm customerId={customerId} />
        {locations.items.length ? <ul className={styles.list}>{locations.items.map((location) => <li className={styles.listItem} key={String(location.id)}><div><strong>{String(location.label)}</strong><div className={styles.meta}>{[location.addressLine1,location.area,location.city,location.state,location.postalCode].filter(Boolean).map(String).join(", ")}<br />{[location.contactName,location.contactPhone,location.contactEmail].filter(Boolean).map(String).join(" · ")}</div></div><span className={styles.meta}>{location.isDefault ? "Default" : String(location.locationType)}</span></li>)}</ul> : <p className={styles.empty}>No locations recorded.</p>}
        {locations.nextCursor ? <p className={styles.meta}><Link href={`/admin/customers/${encodeURIComponent(customerId)}?locationsCursor=${encodeURIComponent(locations.nextCursor)}`}>More locations</Link></p> : null}
      </section>
      <section className={styles.section}><h2>Private attachment metadata</h2>
        {attachments.items.length ? <ul className={styles.list}>{attachments.items.map((attachment) => <li className={styles.listItem} key={String(attachment.id)}><span>{String(attachment.originalName)}</span><span className={styles.meta}>{String(attachment.status)} · {String(attachment.sizeBytes)} bytes</span></li>)}</ul> : <p className={styles.empty}>No attachment metadata recorded. Uploads are not enabled in this phase.</p>}
        {attachments.nextCursor ? <p className={styles.meta}><Link href={`/admin/customers/${encodeURIComponent(customerId)}?attachmentsCursor=${encodeURIComponent(attachments.nextCursor)}`}>More attachments</Link></p> : null}
      </section>
    </AdminShell>
  );
}
