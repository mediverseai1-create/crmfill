"use client";
export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="panel"><h2>That did not work.</h2><p className="dim">{error.digest ? "Something went wrong on the server. Please try again." : error.message}</p><button className="btn" onClick={reset}>Try again</button></div>;
}
