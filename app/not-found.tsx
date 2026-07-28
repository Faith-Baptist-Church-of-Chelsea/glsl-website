import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center bg-slate-950 px-4 py-24 text-center text-white">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-400">404</p>
        <h1 className="mt-2 text-4xl sm:text-6xl">Page not found</h1>
        <p className="mx-auto mt-4 max-w-md text-slate-300">
          The page you&rsquo;re looking for doesn&rsquo;t exist — but the
          Word of God is still going out.
        </p>
        <Link
          href="/"
          className="mt-8 inline-block rounded-lg bg-brand-500 px-8 py-4 font-bold text-white transition-colors hover:bg-brand-600"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
