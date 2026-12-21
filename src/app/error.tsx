"use client";

type AppErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function AppError({ reset }: AppErrorProps) {
  return (
    <main className="system-state" role="alert">
      <h1>Something went wrong</h1>
      <p>The page could not be displayed. You can try again.</p>
      <button className="system-button" type="button" onClick={reset}>Try again</button>
    </main>
  );
}
