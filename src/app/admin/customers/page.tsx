import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/admin-page";
import { AdminShell } from "@/components/admin/admin-shell";
import { CustomerCreateForm } from "@/components/admin/admin-forms";
import { listCustomers } from "@/lib/platform/service";
import styles from "../workspace.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Customers", robots: { index: false, follow: false } };

type PageProps = { searchParams: Promise<{ q?: string; status?: string; cursor?: string }> };

export default async function CustomersPage({ searchParams }: PageProps) {
  await requireAdminPage();
  const params = await searchParams;
  const q = params.q ?? "";
  const status = params.status ?? "";
  const result = await listCustomers({ pageSize: "25", cursor: params.cursor ?? null, q: q || null, status: status || null });
  return (
    <AdminShell active="customers">
      <p className={styles.eyebrow}>Shared records</p>
      <h1 className={styles.heading}>Customers</h1>
      <p className={styles.description}>Create and maintain customer master records. Contacts and locations are managed separately on each customer record.</p>
      <section className={styles.section} aria-labelledby="create-customer-heading">
        <h2 id="create-customer-heading">Add customer</h2>
        <CustomerCreateForm />
      </section>
      <section className={styles.section} aria-labelledby="customer-list-heading">
        <form className={styles.filters} method="get">
          <label>Search name or phone<input type="search" name="q" defaultValue={q} maxLength={80} /></label>
          <label>Status<select name="status" defaultValue={status}><option value="">All</option><option value="active">Active</option><option value="archived">Archived</option></select></label>
          <button type="submit">Apply filters</button>
        </form>
        <div className={styles.sectionHeading}><h2 id="customer-list-heading">Customer records</h2><span className={styles.meta}>{result.items.length} shown</span></div>
        {result.items.length ? <ul className={styles.list}>
          {result.items.map((customer) => (
            <li className={styles.listItem} key={customer.id}>
              <div><Link href={`/admin/customers/${encodeURIComponent(customer.id)}`}>{String(customer.displayName)}</Link><div className={styles.meta}>{String(customer.customerType)} · {String(customer.status)} · {String(customer.customerNumber??"Internal ID only")}</div></div>
              <span className={styles.meta}>{typeof customer.primaryPhone === "string" ? customer.primaryPhone : "No phone recorded"}</span>
            </li>
          ))}
        </ul> : <p className={styles.empty}>No customer records yet. Add a customer to begin.</p>}
        {result.nextCursor ? <p className={styles.meta}><Link href={`/admin/customers?cursor=${encodeURIComponent(result.nextCursor)}&q=${encodeURIComponent(q)}&status=${encodeURIComponent(status)}`}>Next page</Link></p> : null}
      </section>
    </AdminShell>
  );
}
