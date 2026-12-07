import { AdminLoginForm } from "./login-form";

export const metadata = { title: "Administrator sign in", robots: { index: false, follow: false } };

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <AdminLoginForm />
    </main>
  );
}
