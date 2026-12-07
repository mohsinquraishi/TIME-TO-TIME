export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center px-6 py-16">
      <div className="mb-8 inline-flex w-fit items-center rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-brand)]">
        Internal development foundation
      </div>
      <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">Time To Time</h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-[var(--color-muted)]">
        The secure business website and operations platform is being built in verified phases.
        Public product information will be published only after business details and contact routes
        have been approved.
      </p>
      <p className="mt-10 text-sm text-[var(--color-muted)]">
        Development environment — not a public business website.
      </p>
    </main>
  );
}
