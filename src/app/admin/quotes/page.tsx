import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/admin-page";
import { AdminShell } from "@/components/admin/admin-shell";
import { QuoteCreateForm } from "@/components/admin/operations-forms";
import { listOperations } from "@/lib/operations/service";
import styles from "../workspace.module.css";
export const dynamic="force-dynamic";
export const metadata={title:"Quotations",robots:{index:false,follow:false}};
export default async function QuotesPage(){await requireAdminPage();const result=await listOperations("quotes",{pageSize:"25",cursor:null,status:null});return <AdminShell active="quotes"><p className={styles.eyebrow}>Commercial records</p><h1 className={styles.heading}>Quotations</h1><p className={styles.description}>Create and revise quotations, record customer decisions against an exact version and explicitly convert approved versions into orders. No invoices or tax calculations are created here.</p><QuoteCreateForm/><section className={styles.section}><h2>Recent quotations</h2>{result.items.length?<ul className={styles.list}>{result.items.map(quote=><li className={styles.listItem} key={String(quote.id)}><div><Link href={"/admin/quotes/"+encodeURIComponent(String(quote.id))}>Quotation {String(quote.id)}</Link><div className={styles.meta}>Customer {String(quote.customerId)} · Version {String(quote.latestVersionNumber)} · {String(quote.status)}</div></div><span className={styles.meta}>{quote.convertedOrderId?"Order "+String(quote.convertedOrderId):"Not converted"}</span></li>)}</ul>:<p className={styles.empty}>No quotations recorded yet.</p>}{result.nextCursor?<p className={styles.meta}>More quotations are available through the API cursor.</p>:null}</section></AdminShell>;}
