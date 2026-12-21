import Link from "next/link";

export default function NotFound() {
  return (
    <main className="system-state">
      <h1>Page not found</h1>
      <p>The page may have moved or is not available in this development phase.</p>
      <Link href="/">Return to the application start page</Link>
    </main>
  );
}
