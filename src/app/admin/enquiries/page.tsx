import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/admin-page";
import { AdminShell } from "@/components/admin/admin-shell";
import { EnquiryCreateForm } from "@/components/admin/admin-forms";
import { listEnquiries } from "@/lib/platform/service";
import styles from "../workspace.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Enquiries", robots: { index: false, follow: false } };

type PageProps = { searchParams: Promise<{ status?: string; cursor?: string }> };

export default async function EnquiriesPage({ searchParams }: PageProps) {
  await requireAdminPage();
  const params = await searchParams;
  const status = params.status ?? "";
  const result = await listEnquiries({ pageSize: "25", cursor: params.cursor ?? null, status: status || null });
  return (
    <AdminShell active="enquiries">
      <p className={styles.eyebrow}>Customer conversations</p>
      <h1 className={styles.heading}>Enquiries</h1>
      <p className={styles.description}>Record WhatsApp, phone, walk-in, website-origin and other enquiries. Public website intake will be added in Phase 9.</p>
      <section className={styles.section} aria-labelledby="create-enquiry-heading">
        <h2 id="create-enquiry-heading">Record enquiry</h2>
        <EnquiryCreateForm />
      </section>
      <section className={styles.section} aria-labelledby="enquiry-list-heading">
        <form className={styles.filters} method="get">
          <label>Status<select name="status" defaultValue={status}>
            <option value="">All statuses</option><option value="new">New</option><option value="in_progress">In progress</option>
            <option value="waiting_for_customer">Waiting for customer</option><option value="closed">Closed</option><option value="not_proceeding">Not proceeding</option>
          </select></label>
          <button type="submit">Apply filter</button>
        </form>
        <div className={styles.sectionHeading}><h2 id="enquiry-list-heading">Recent enquiries</h2><span className={styles.meta}>{result.items.length} shown</span></div>
        {result.items.length ? <ul className={styles.list}>
          {result.items.map((enquiry) => {
            const contact = enquiry.contactSnapshot as { name?: string | null; phone?: string | null } | undefined;
            return <li className={styles.listItem} key={enquiry.id}>
              <div><Link href={`/admin/enquiries/${encodeURIComponent(enquiry.id)}`}>{contact?.name || contact?.phone || "Unidentified contact"}</Link><div className={styles.meta}>{String(enquiry.source)} · {String(enquiry.status)}</div></div>
              <span className={styles.meta}>{Array.isArray(enquiry.productCategories) ? enquiry.productCategories.map(String).join(", ") : ""}</span>
            </li>;
          })}
        </ul> : <p className={styles.empty}>No enquiries recorded yet.</p>}
        {result.nextCursor ? <p className={styles.meta}><Link href={`/admin/enquiries?cursor=${encodeURIComponent(result.nextCursor)}&status=${encodeURIComponent(status)}`}>Next page</Link></p> : null}
      </section>
    </AdminShell>
  );
}
