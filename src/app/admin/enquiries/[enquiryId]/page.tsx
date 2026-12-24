import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/admin-page";
import { AdminShell } from "@/components/admin/admin-shell";
import { CommunicationCreateForm, FollowUpCreateForm, FollowUpCompleteForm, FollowUpRescheduleForm } from "@/components/admin/admin-forms";
import { getEnquiry, listCommunications, listActivity, listEnquiryFollowUps, listCustomers } from "@/lib/platform/service";
import { listPrivateAttachmentMetadata } from "@/lib/platform/attachments";
import { listEnquiryStatusHistory,listChimneyMeasurementsForEnquiry,listAssignableAdmins } from "@/lib/operations/service";
import { formatOperationTimestamp } from "@/lib/operations/format";
import { EnquiryTransitionForm,EnquiryAssignForm,EnquiryLinkCustomerForm,FeasibilityForm,ChimneyMeasurementForm } from "@/components/admin/operations-forms";
import styles from "../../workspace.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Enquiry record", robots: { index: false, follow: false } };
type PageProps = {
  params: Promise<{ enquiryId: string }>;
  searchParams: Promise<{ communicationsCursor?: string; activityCursor?: string; attachmentsCursor?: string; followUpsCursor?: string }>;
};

export default async function EnquiryDetailPage({ params, searchParams }: PageProps) {
  await requireAdminPage();
  const { enquiryId } = await params;
  const cursors = await searchParams;
  const [enquiry, communications, activity, attachments, followUps] = await Promise.all([
    getEnquiry(enquiryId),
    listCommunications(enquiryId, { pageSize: "25", cursor: cursors.communicationsCursor ?? null }),
    listActivity("enquiry", enquiryId, { pageSize: "25", cursor: cursors.activityCursor ?? null }),
    listPrivateAttachmentMetadata("enquiry", enquiryId, { pageSize: "25", cursor: cursors.attachmentsCursor ?? null }),
    listEnquiryFollowUps(enquiryId, { pageSize: "25", cursor: cursors.followUpsCursor ?? null }),
  ]);
  const [statusHistory,measurements,admins,customerRecords] = await Promise.all([listEnquiryStatusHistory(enquiryId),listChimneyMeasurementsForEnquiry(enquiryId),listAssignableAdmins(),typeof enquiry.customerId==="string"?Promise.resolve({items:[] as Array<Record<string,unknown>>}):listCustomers({pageSize:"100",cursor:null,q:null,status:"active"})]);const customerOptions=customerRecords.items.map(customer=>({value:String(customer.id),label:`${String(customer.displayName)} · ${String(customer.primaryPhone??"No phone")} · ${String(customer.id)}`}));
  const contact = enquiry.contactSnapshot as { name?: string | null; phone?: string | null; email?: string | null; location?: string | null } | undefined;
  return (
    <AdminShell active="enquiries">
      <p className={styles.eyebrow}><Link href="/admin/enquiries">Enquiries</Link> / Record</p>
      <h1 className={styles.heading}>{String(contact?.name || contact?.phone || "Enquiry")}</h1>
      <p className={styles.description}>{enquiry.source === "website" ? "Website" : String(enquiry.source)} · {String(enquiry.status)} · {Array.isArray(enquiry.productCategories) ? enquiry.productCategories.map(String).join(", ") : ""}</p>
      <section className={styles.card}><h2>Contact details</h2><p>Name: {String(contact?.name || "Not provided")}</p><p>Phone: {String(contact?.phone || "Not provided")}</p>{contact?.email ? <p>Email: {contact.email}</p> : null}{contact?.location ? <p>City or area: {contact.location}</p> : null}</section>
      <section className={styles.card}><h2>Initial requirements</h2><p>{String(enquiry.initialRequirements)}</p><p className={styles.meta}>Record ID: {enquiryId}</p></section>
      <section className={styles.section}><h2>CRM workflow</h2><EnquiryTransitionForm enquiryId={enquiryId} currentStatus={String(enquiry.status)}/><p className={styles.meta}>Currently assigned administrator: {String(enquiry.assignedAdminUid??"Unassigned")}</p><EnquiryAssignForm enquiryId={enquiryId} currentAdminUid={typeof enquiry.assignedAdminUid==="string"?enquiry.assignedAdminUid:""} admins={admins.map(admin=>({value:admin.id,label:admin.displayName||admin.email||admin.id}))}/>{typeof enquiry.customerId!=="string"?<EnquiryLinkCustomerForm enquiryId={enquiryId} customers={customerOptions}/>:<p className={styles.meta}>Linked customer: {String(enquiry.customerId)}</p>}<h3>Status history</h3>{statusHistory.length?<ul className={styles.list}>{statusHistory.map(event=><li className={styles.listItem} key={String(event.id)}><span>{String(event.fromStatus)} → {String(event.toStatus)} · {String(event.reason??"")}</span><span className={styles.meta}>{String(event.actorUid)} · {formatOperationTimestamp(event.occurredAt)}</span></li>)}</ul>:<p className={styles.empty}>No status transitions recorded yet.</p>}</section>
      {Array.isArray(enquiry.productCategories)&&enquiry.productCategories.includes("stencils")?<section className={styles.section}><h2>Stencil feasibility</h2><p className={styles.meta}>Latest feasibility record ID: {String(enquiry.latestStencilFeasibilityId??"not recorded")}</p><FeasibilityForm enquiryId={enquiryId}/></section>:null}
      {Array.isArray(enquiry.productCategories)&&enquiry.productCategories.includes("chimneys")&&typeof enquiry.customerId==="string"?<section className={styles.section}><h2>Chimney site measurements</h2>{["converted_to_order","not_proceeding"].includes(String(enquiry.status))?<p className={styles.meta}>This enquiry is closed. Record any post-conversion remeasurement against the relevant order item.</p>:<ChimneyMeasurementForm customerId={String(enquiry.customerId)} enquiryId={enquiryId}/>}{measurements.length?<ul className={styles.list}>{measurements.map(m=><li className={styles.listItem} key={String(m.id)}><span>Version {String(m.versionNumber)} · {String(m.siteCity)} · {String(m.unit)} · Measurement ID: {String(m.id)}</span><span className={styles.meta}>{String(m.recordedBy)} · {formatOperationTimestamp(m.visitAt)}</span></li>)}</ul>:<p className={styles.empty}>No site measurements recorded.</p>}</section>:null}
      <section className={styles.section}><h2>Record communication</h2><CommunicationCreateForm enquiryId={enquiryId} /></section>
      <section className={styles.section}><h2>Schedule a follow-up</h2><p className={styles.meta}>Due dates use the Asia/Kolkata business timezone. No automatic messages are sent.</p><FollowUpCreateForm enquiryId={enquiryId} /></section>
      <section className={styles.section}><h2>Follow-up history</h2>
        {followUps.items.length ? <ul className={styles.list}>{followUps.items.map((item) => <li className={styles.listItem} key={String(item.id)}>
          <div><strong>{String(item.status)}</strong><div className={styles.meta}>{new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }).format(new Date(String(item.dueAt)))} · Assigned to {String(item.assignedAdminEmail)}</div>{typeof item.notes === "string" ? <p>{item.notes}</p> : null}{typeof item.outcomeNotes === "string" ? <p>Outcome: {item.outcomeNotes}</p> : null}{typeof item.rescheduledFromId === "string" ? <p className={styles.meta}>Created from an earlier follow-up.</p> : null}{typeof item.rescheduledToId === "string" ? <p className={styles.meta}>Replaced by a newer follow-up.</p> : null}</div>
          {item.status === "scheduled" ? <div className={styles.followUpActions}><FollowUpCompleteForm followUpId={String(item.id)} /><FollowUpRescheduleForm followUpId={String(item.id)} /></div> : null}
        </li>)}</ul> : <p className={styles.empty}>No follow-ups recorded.</p>}
        {followUps.nextCursor ? <p className={styles.meta}><Link href={`/admin/enquiries/${encodeURIComponent(enquiryId)}?followUpsCursor=${encodeURIComponent(followUps.nextCursor)}`}>More follow-ups</Link></p> : null}
      </section>
      <section className={styles.section}><h2>Communication history</h2>
        {communications.items.length ? <ul className={styles.list}>{communications.items.map((entry) => <li className={styles.listItem} key={String(entry.id)}><div><strong>{String(entry.channel)}</strong><p>{String(entry.summary)}</p></div><span className={styles.meta}>{String(entry.occurredAt ?? "")}</span></li>)}</ul> : <p className={styles.empty}>No communication recorded yet.</p>}
      </section>
      {communications.nextCursor ? <p className={styles.meta}><Link href={`/admin/enquiries/${encodeURIComponent(enquiryId)}?communicationsCursor=${encodeURIComponent(communications.nextCursor)}`}>More communications</Link></p> : null}
      <section className={styles.section}><h2>Activity history</h2>
        {activity.items.length ? <ul className={styles.list}>{activity.items.map((event) => <li className={styles.listItem} key={String(event.id)}><span>{String(event.summary)}{event.action==="enquiry.assigned"?` · ${String(event.previousAssignedAdminUid??"Unassigned")} → ${String(event.assignedAdminUid??"Unassigned")}`:event.action==="enquiry.customer_linked"?` · ${String(event.previousCustomerId??"Unlinked")} → ${String(event.customerId)}`:""}</span><span className={styles.meta}>{String(event.actorUid)} · {formatOperationTimestamp(event.occurredAt)}</span></li>)}</ul> : <p className={styles.empty}>No activity recorded.</p>}
        {activity.nextCursor ? <p className={styles.meta}><Link href={`/admin/enquiries/${encodeURIComponent(enquiryId)}?activityCursor=${encodeURIComponent(activity.nextCursor)}`}>More activity</Link></p> : null}
      </section>
      <section className={styles.section}><h2>Private attachment metadata</h2>
        {attachments.items.length ? <ul className={styles.list}>{attachments.items.map((attachment) => <li className={styles.listItem} key={String(attachment.id)}><span>{String(attachment.originalName)}</span><span className={styles.meta}>{String(attachment.status)} · {String(attachment.sizeBytes)} bytes</span></li>)}</ul> : <p className={styles.empty}>No attachment metadata recorded. Uploads are not enabled in this phase.</p>}
        {attachments.nextCursor ? <p className={styles.meta}><Link href={`/admin/enquiries/${encodeURIComponent(enquiryId)}?attachmentsCursor=${encodeURIComponent(attachments.nextCursor)}`}>More attachments</Link></p> : null}
      </section>
    </AdminShell>
  );
}
