import { redirect } from "next/navigation";
import { AdminAuthenticationError, requireActiveAdmin } from "@/lib/auth/admin-session";
import { AdminLogoutButton } from "./logout-button";

export const metadata = { title: "Admin workspace", robots: { index: false, follow: false } };

export default async function AdminHomePage() {
  let admin: { uid: string };
  try {
    admin = await requireActiveAdmin();
  } catch (error) {
    if (error instanceof AdminAuthenticationError) redirect("/admin/login");
    throw error;
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col px-6 py-16">
      <p className="text-sm font-medium text-[var(--color-brand)]">Protected administrator area</p>
      <h1 className="mt-3 text-3xl font-semibold">Time To Time admin workspace</h1>
      <p className="mt-4 text-[var(--color-muted)]">Authenticated administrator UID: {admin.uid}</p>
      <p className="mt-8 text-sm text-[var(--color-muted)]">Workspace modules will be introduced in their approved delivery phases.</p>
      <AdminLogoutButton />
    </main>
  );
}
