import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminAuthenticationError, requireActiveAdmin } from "@/lib/auth/admin-session";
import { getSessionCookieName } from "@/lib/auth/cookie-names";
import { AdminLogoutButton } from "./logout-button";
import styles from "./admin.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin workspace", robots: { index: false, follow: false } };

export default async function AdminHomePage() {
  const cookieStore = await cookies();
  try {
    await requireActiveAdmin(cookieStore.get(getSessionCookieName())?.value);
  } catch (error) {
    if (error instanceof AdminAuthenticationError) redirect("/admin/login");
    throw error;
  }

  return (
    <main className={styles.main}>
      <p className={styles.eyebrow}>Protected administrator area</p>
      <h1 className={styles.heading}>Time To Time admin workspace</h1>
      <p className={styles.description}>You are signed in as an authorized administrator.</p>
      <p className={styles.description}>Workspace modules will be introduced in their approved delivery phases.</p>
      <AdminLogoutButton />
    </main>
  );
}
