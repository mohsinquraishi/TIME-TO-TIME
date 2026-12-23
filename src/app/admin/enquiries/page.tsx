import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/admin-page";
import { AdminShell } from "@/components/admin/admin-shell";
import { EnquiryCreateForm } from "@/components/admin/admin-forms";
import { listEnquiries } from "@/lib/platform/service";
import styles from "../workspace.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Enquiries", robots: { index: false, follow: false } };

type PageProps = { searchParams: Promise<{ cursor?: string; status?: string }> };

export default async function EnquiriesPage({ searchParams }: PageProps) {
  await requireAdminPage();
  const params = await searchParams;
  const allowed = ["new","contacted","requirements_pending","feasibility_checking","quotation_pending","quotation_sent","awaiting_customer_decision","approved","converted_to_order","not_proceeding"];
  const status = allowed.includes(params.status ?? "") ? params.status ?? null : null;
  const result = await listEnquiries({ pageSize: "25", cursor: params.cursor ?? null, status });
  return (
    <AdminShell active="enquiries">
      <p className={styles.eyebrow}>Customer conversations</p>
      <h1 className={styles.heading}>Enquiries</h1>
      <p className={styles.description}>Record WhatsApp, phone, walk-in, website-origin and other enquiries. Website submissions appear here alongside enquiries recorded by the administrators.</p>
      <section className={styles.section} aria-labelledby="create-enquiry-heading">
        <h2 id="create-enquiry-heading">Record enquiry</h2>
        <EnquiryCreateForm />
      </section>
      <section className={styles.section} aria-labelledby="enquiry-list-heading">
        <div className={styles.sectionHeading}><h2 id="enquiry-list-heading">Recent enquiries</h2><span className={styles.meta}>{result.items.length} shown</span></div>
        <form method="get" className={styles.form}><label htmlFor="enquiry-status">Filter by status</label><select id="enquiry-status" name="status" defaultValue={status ?? ""}><option value="">All statuses</option>{allowed.map(value=><option key={value} value={value}>{value.replaceAll("_"," ")}</option>)}</select><button type="submit">Apply filter</button><Link href="/admin/enquiries">Clear</Link></form>
        {result.items.length ? <ul className={styles.list}>
          {result.items.map((enquiry) => {
            const contact = enquiry.contactSnapshot as { name?: string | null; phone?: string | null } | undefined;
            return <li className={styles.listItem} key={enquiry.id}>
              <div><Link href={`/admin/enquiries/${encodeURIComponent(enquiry.id)}`}>{contact?.name || contact?.phone || "Unidentified contact"}</Link><div className={styles.meta}>{(enquiry.source === "website" ? "Website" : String(enquiry.source))} · {String(enquiry.status)}</div></div>
              <span className={styles.meta}>{Array.isArray(enquiry.productCategories) ? enquiry.productCategories.map(String).join(", ") : ""}</span>
            </li>;
          })}
        </ul> : <p className={styles.empty}>No enquiries recorded yet.</p>}
        {result.nextCursor ? <p className={styles.meta}><Link href={`/admin/enquiries?${status ? `status=${encodeURIComponent(status)}&` : ""}cursor=${encodeURIComponent(result.nextCursor)}`}>Next page</Link></p> : null}
      </section>
    </AdminShell>
  );
}
