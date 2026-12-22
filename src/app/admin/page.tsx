import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminAuthenticationError, requireActiveAdmin } from "@/lib/auth/admin-session";
import { AdminLogoutButton } from "./logout-button";

export const metadata: Metadata = {
  title: "Administrator workspace",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  try {
    await requireActiveAdmin();
  } catch (error) {
    if (error instanceof AdminAuthenticationError) redirect("/admin/login");
    throw error;
  }

  return (
    <main style={{ maxWidth: 880, margin: "0 auto", padding: "48px 24px" }}>
      <p style={{ color: "var(--color-brand-primary)", fontWeight: 700 }}>Protected administrator area</p>
      <h1 style={{ fontSize: 32, margin: "8px 0 12px" }}>Time To Time workspace</h1>
      <p style={{ color: "var(--color-text-secondary)", maxWidth: 620 }}>
        Your administrator session is active. Business modules will be introduced in their approved delivery phases.
      </p>
      <div style={{ marginTop: 32 }}>
        <AdminLogoutButton />
      </div>
    </main>
  );
}
