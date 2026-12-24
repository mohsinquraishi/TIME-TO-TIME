import type { ReactNode } from "react";
import Link from "next/link";
import { AdminLogoutButton } from "@/app/admin/logout-button";
import styles from "./admin-shell.module.css";

const navigation = [
  { href: "/admin", label: "Dashboard", key: "dashboard" },
  { href: "/admin/customers", label: "Customers", key: "customers" },
  { href: "/admin/enquiries", label: "Enquiries", key: "enquiries" },
  { href: "/admin/quotes", label: "Quotes", key: "quotes" },
  { href: "/admin/orders", label: "Orders", key: "orders" },
  { href: "/admin/production", label: "Production", key: "production" },
] as const;

export function AdminShell({ children, active }: { children: ReactNode; active: string }) {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/admin" aria-label="Time To Time admin home">
          <span className={styles.brandMark} aria-hidden="true">TT</span>
          <span><strong>Time To Time</strong><small>Administrator workspace</small></span>
        </Link>
        <div className={styles.headerActions}>
          <span className={styles.adminLabel}>Authorized administrator</span>
          <AdminLogoutButton />
        </div>
      </header>
      <div className={styles.body}>
        <nav className={styles.navigation} aria-label="Administrator workspace">
          {navigation.map((item) => (
            <Link
              className={active === item.key ? styles.activeLink : styles.link}
              href={item.href}
              key={item.key}
              aria-current={active === item.key ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
