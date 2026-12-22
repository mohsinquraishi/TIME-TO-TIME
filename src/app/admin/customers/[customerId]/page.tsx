import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/admin-page";
import { AdminShell } from "@/components/admin/admin-shell";
import { ContactCreateForm, LocationCreateForm, CommunicationCreateForm } from "@/components/admin/admin-forms";
import { getCustomer, listContacts, listLocations, listActivity, listCustomerCommunications } from "@/lib/platform/service";
import styles from "../../workspace.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Customer record", robots: { index: false, follow: false } };
type PageProps = { params: Promise<{ customerId: string }> };

export default async function CustomerDetailPage({ params }: PageProps) {
  await requireAdminPage();
  const { customerId } = await params;
  const [customer, contacts, locations, activity, communications] = await Promise.all([
    getCustomer(customerId), listContacts(customerId), listLocations(customerId), listActivity("customer", customerId), listCustomerCommunications(customerId),
  ]);
  return (
    <AdminShell active="customers">
      <p className={styles.eyebrow}><Link href="/admin/customers">Customers</Link> / Record</p>
      <h1 className={styles.heading}>{String(customer.displayName)}</h1>
      <p className={styles.description}>{String(customer.customerType)} · {String(customer.status)} · {typeof customer.primaryPhone === "string" ? customer.primaryPhone : "No primary phone"}</p>
      <div className={styles.cards}>
        <section className={styles.card}><h2>Customer details</h2>
          <p>{typeof customer.businessName === "string" ? customer.businessName : "No business name recorded"}</p>
          <p>{typeof customer.email === "string" ? customer.email : "No email recorded"}</p>
          <p className={styles.meta}>Record ID: {customerId}</p>
        </section>
        <section className={styles.card}><h2>Activity history</h2>
          {activity.length ? <ul className={styles.list}>{activity.map((event) => <li key={String(event.id)} className={styles.listItem}><span>{String(event.summary)}</span><span className={styles.meta}>{String(event.occurredAt ?? "")}</span></li>)}</ul> : <p className={styles.empty}>No activity recorded.</p>}
        </section>
      </div>

      <section className={styles.section}><h2>Record customer communication</h2><CommunicationCreateForm customerId={customerId} /></section>
      <section className={styles.section}><h2>Communication history</h2>
        {communications.length ? <ul className={styles.list}>{communications.map((entry) => <li className={styles.listItem} key={String(entry.id)}><div><strong>{String(entry.channel)}</strong><p>{String(entry.summary)}</p></div><span className={styles.meta}>{String(entry.occurredAt ?? "")}</span></li>)}</ul> : <p className={styles.empty}>No communication recorded yet.</p>}
      </section>
      <section className={styles.section}><h2>Contacts</h2><ContactCreateForm customerId={customerId} />
        {contacts.length ? <ul className={styles.list}>{contacts.map((contact) => <li className={styles.listItem} key={String(contact.id)}><div><strong>{String(contact.name)}</strong><div className={styles.meta}>{String(contact.phone)} · {contact.isPrimary ? "Primary" : "Additional"}</div></div></li>)}</ul> : <p className={styles.empty}>No contacts recorded.</p>}
      </section>
      <section className={styles.section}><h2>Saved locations</h2><LocationCreateForm customerId={customerId} />
        {locations.length ? <ul className={styles.list}>{locations.map((location) => <li className={styles.listItem} key={String(location.id)}><div><strong>{String(location.label)}</strong><div className={styles.meta}>{[location.addressLine1,location.area,location.city,location.state,location.postalCode].filter(Boolean).map(String).join(", ")}</div></div><span className={styles.meta}>{location.isDefault ? "Default" : String(location.locationType)}</span></li>)}</ul> : <p className={styles.empty}>No locations recorded.</p>}
      </section>
    </AdminShell>
  );
}
