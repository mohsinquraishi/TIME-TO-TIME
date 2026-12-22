import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminAuthenticationError, requireActiveAdmin } from "@/lib/auth/admin-session";
import { getSessionCookieName } from "@/lib/auth/cookie-names";
import { AdminLogoutButton } from "./logout-button";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin workspace", robots: { index: false, follow: false } };

export default async function AdminHomePage() {
  const cookieStore = await cookies();
  let admin: { uid: string };
  try {
    admin = await requireActiveAdmin(cookieStore.get(getSessionCookieName())?.value);
  } catch (error) {
    if (error instanceof AdminAuthenticationError) redirect("/admin/login");
    throw error;
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col px-6 py-16">
      <p className="text-sm font-medium text-[var(--color-brand)]">Protected administrator area</p>
      <h1 className="mt-3 text-3xl font-semibold">Time To Time admin workspace</h1>
      <p className="mt-4 text-[var(--color-muted)]">You are signed in as an authorized administrator.</p>
      <span className="sr-only">Administrator UID: {admin.uid}</span>
      <p className="mt-8 text-sm text-[var(--color-muted)]">Workspace modules will be introduced in their approved delivery phases.</p>
      <AdminLogoutButton />
    </main>
  );
}
