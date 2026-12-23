import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/admin-page";
import { AdminShell } from "@/components/admin/admin-shell";
import { listOperations } from "@/lib/operations/service";
import styles from "../workspace.module.css";
export const dynamic="force-dynamic";
export const metadata={title:"Orders",robots:{index:false,follow:false}};
export default async function OrdersPage(){await requireAdminPage();const result=await listOperations("orders",{pageSize:"25",cursor:null,status:null});return <AdminShell active="orders"><p className={styles.eyebrow}>Customer work</p><h1 className={styles.heading}>Orders</h1><p className={styles.description}>Orders are created only by explicit conversion of an approved quotation version. Production progress is tracked independently for each item.</p>{result.items.length?<ul className={styles.list}>{result.items.map(order=><li className={styles.listItem} key={String(order.id)}><div><Link href={"/admin/orders/"+encodeURIComponent(String(order.id))}>Order {String(order.id)}</Link><div className={styles.meta}>Customer {String(order.customerId)} · {String(order.status)}</div></div><span className={styles.meta}>Quote version {String(order.quoteVersionId)}</span></li>)}</ul>:<p className={styles.empty}>No orders recorded yet. Convert an approved quotation to create an order.</p>}</AdminShell>;}
