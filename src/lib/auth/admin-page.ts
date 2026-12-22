import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminAuthenticationError, requireActiveAdmin } from "@/lib/auth/admin-session";
import { getSessionCookieName } from "@/lib/auth/cookie-names";

export async function requireAdminPage() {
  const cookieStore = await cookies();
  try {
    return await requireActiveAdmin(cookieStore.get(getSessionCookieName())?.value);
  } catch (error) {
    if (error instanceof AdminAuthenticationError) redirect("/admin/login");
    throw error;
  }
}
