import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/admin-page";
import { AdminShell } from "@/components/admin/admin-shell";
import { listOperations } from "@/lib/operations/service";
import styles from "../workspace.module.css";
export const dynamic="force-dynamic";
export const metadata={title:"Production",robots:{index:false,follow:false}};
export default async function ProductionPage(){await requireAdminPage();const result=await listOperations("production",{pageSize:"50",cursor:null,status:null});return <AdminShell active="production"><p className={styles.eyebrow}>Workshop operations</p><h1 className={styles.heading}>Production queue</h1><p className={styles.description}>Production stages are item-specific. Quality checks, rework and fulfilment are separate recorded events.</p>{result.items.length?<ul className={styles.list}>{result.items.map(item=><li className={styles.listItem} key={String(item.id)}><div><Link href={"/admin/orders/"+encodeURIComponent(String(item.orderId))}>Order item {String(item.id)}</Link><div className={styles.meta}>{String(item.productCategory)} · {String(item.description)} · Qty {String(item.orderedQuantity)} · {String(item.stage)}</div></div><span className={styles.meta}>Order {String(item.orderId)}</span></li>)}</ul>:<p className={styles.empty}>No production items are waiting.</p>}</AdminShell>;}
