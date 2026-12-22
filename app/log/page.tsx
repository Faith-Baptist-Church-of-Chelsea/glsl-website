import type { Metadata } from "next";
import Link from "next/link";
import { summarize } from "@/lib/tracker";
import { isSignedIn, trackerConfigured } from "@/lib/tracker-auth";
import { getConfig, listEvents } from "@/lib/tracker-db";
import LoginForm from "./LoginForm";
import TeamLog from "./TeamLog";

// The team side of the assembly tracker: log each assembly stop, fix
// mistakes, and set the year's goal. Behind one shared password
// (TRACKER_PASSWORD in Vercel). The public sees only /progress.

export const metadata: Metadata = {
  title: "Team log",
  robots: { index: false, follow: false },
};

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex-1 bg-slate-50">
      <div className="bg-slate-950 px-4 py-12 text-center text-white">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-400">Seedline team</p>
        <h1 className="mt-2 text-4xl sm:text-5xl">Assembly log</h1>
      </div>
      <div className="mx-auto max-w-md px-4 py-12">{children}</div>
    </main>
  );
}

export default async function LogPage() {
  if (!trackerConfigured()) {
    return (
      <Shell>
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-slate-700">
          The team log isn&rsquo;t switched on yet. Whoever looks after the
          website needs to set a team password (<code>TRACKER_PASSWORD</code>)
          in the site&rsquo;s Vercel project.
        </p>
      </Shell>
    );
  }

  if (!(await isSignedIn())) {
    return (
      <Shell>
        <LoginForm />
        <p className="mt-6 text-center text-sm text-slate-600">
          Just want to see how the year is going?{" "}
          <Link href="/progress" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
            View the progress page
          </Link>
        </p>
      </Shell>
    );
  }

  let data: Awaited<ReturnType<typeof load>>;
  try {
    data = await load();
  } catch (err) {
    console.error("Assembly tracker: could not load the team log", err);
    return (
      <Shell>
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-slate-700">
          The log can&rsquo;t reach its database right now. Nothing is lost —
          please try again in a few minutes.
        </p>
      </Shell>
    );
  }

  return <TeamLog events={data.events} config={data.config} summary={data.summary} />;
}

async function load() {
  const [config, events] = await Promise.all([getConfig(), listEvents()]);
  return { config, events, summary: summarize(events, config, new Date()) };
}
