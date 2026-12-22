import type { Metadata } from "next";
import Link from "next/link";
import { BarRows, GoalBar, MonthChart, StateMap } from "@/components/TrackerCharts";
import { STATE_NAMES, fmt, paceText, pctText } from "@/lib/tracker";
import { loadPublicSummary } from "@/lib/tracker-db";

// The public side of the assembly tracker: how far along this year's goal
// is, and where the work has happened. Totals only — the individual
// events (church names, who logged them, notes) stay on the team page.

export const metadata: Metadata = {
  title: "Progress",
  description:
    "Follow Great Lakes Seedline's progress through the year — John & Romans Scripture booklets assembled by local churches, by state, language, and month.",
};

// Re-read the numbers at least hourly so "where we should be today" stays
// current. Logging an event on /log refreshes this page immediately.
export const revalidate = 3600;

export default async function ProgressPage() {
  const s = await loadPublicSummary();

  if (!s) {
    return (
      <main className="flex-1">
        <section className="bg-slate-950 px-4 py-24 text-center text-white">
          <h1 className="text-4xl sm:text-5xl">Assembly progress</h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-slate-300">
            The progress numbers can&rsquo;t be loaded right now. Please check
            back in a little while.
          </p>
        </section>
      </main>
    );
  }

  const pace = paceText(s);
  const notStarted = s.phase === "before";
  const tiles = [
    { label: "Progress", value: pctText(s), note: "of the goal" },
    { label: "Pace", value: pace.value, note: pace.note },
    { label: "Projects", value: fmt(s.eventCount), note: "assembly events" },
    { label: "States", value: fmt(s.stateCount), note: "states served" },
    { label: "Languages", value: fmt(s.langCount), note: s.langCount === 1 ? "language" : "languages" },
    { label: "Volunteers", value: fmt(s.volunteers), note: "volunteer shifts" },
  ];

  return (
    <main className="flex-1">
      {/* The headline number and the goal bar. */}
      <section className="bg-slate-950 px-4 pb-14 pt-12 text-white sm:pt-16">
        <div className="mx-auto max-w-5xl">
          <p className="animate-rise animate-rise-1 text-sm font-semibold uppercase tracking-wider text-brand-400">
            {s.year} goal
          </p>
          <h1 className="animate-rise animate-rise-1 mt-2 text-4xl sm:text-6xl">
            Assembly <span className="text-brand-400">progress</span>
          </h1>

          <div className="animate-rise animate-rise-2 mt-8 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="font-display text-7xl leading-none tracking-tight text-brand-400 sm:text-9xl">
              {fmt(s.total)}
            </span>
            <span className="text-lg text-slate-300 sm:text-2xl">
              of {fmt(s.goal)}{" "}
              John &amp; Romans assembled
            </span>
          </div>

          <div className="animate-rise animate-rise-3 mt-5">
            <GoalBar summary={s} />
            <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-300">
              <span>
                <span className="mr-1.5 inline-block size-3 rounded-sm bg-brand-400 align-[-1px]" aria-hidden="true" />
                Assembled so far
              </span>
              {s.phase === "during" && (
                <span>
                  <span className="mr-1.5 inline-block size-3 rounded-sm bg-white align-[-1px]" aria-hidden="true" />
                  Where we should be today
                </span>
              )}
              {notStarted && (
                <span>
                  The {s.year} count begins January 1 — {s.daysToStart} day{s.daysToStart === 1 ? "" : "s"} to go.
                </span>
              )}
            </p>
          </div>

          <dl className="animate-rise animate-rise-4 mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {tiles.map((t) => (
              <div key={t.label} className="flex flex-col rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-center">
                <dt className="text-xs font-semibold uppercase tracking-wider text-brand-400">{t.label}</dt>
                <dd className="mt-1 text-2xl font-bold leading-tight">{t.value}</dd>
                <dd className="text-xs text-slate-400">{t.note}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Where, and in which languages. */}
      <section className="px-4 py-14">
        <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 className="text-3xl text-slate-900 sm:text-4xl">Where we&rsquo;ve been</h2>
            <p className="mb-5 mt-2 text-slate-600">
              Every church that hosts a project adds to its state. The
              brighter the state, the more booklets assembled there.
            </p>
            <StateMap summary={s} />
          </div>
          <div>
            <h2 className="text-3xl text-slate-900 sm:text-4xl">By language</h2>
            <p className="mb-5 mt-2 text-slate-600">
              Booklets assembled in each language this year.
            </p>
            <BarRows rows={s.byLang.slice(0, 20)} empty={`Nothing logged yet for ${s.year}.`} />

            <h2 className="mt-10 text-3xl text-slate-900 sm:text-4xl">Top states</h2>
            <p className="mb-5 mt-2 text-slate-600">Leading states by booklets assembled.</p>
            <BarRows
              rows={s.topStates}
              empty={`Nothing logged yet for ${s.year}.`}
              label={(k) => STATE_NAMES[k] ?? k}
            />
          </div>
        </div>
      </section>

      {/* The year, month by month. */}
      <section className="bg-slate-50 px-4 py-14">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl text-slate-900 sm:text-4xl">Month by month</h2>
          <p className="mb-8 mt-2 text-slate-600">
            Booklets assembled each month of {s.year}, against the pace
            needed to reach the goal.
          </p>
          <MonthChart summary={s} />
        </div>
      </section>

      {/* The invitation. */}
      <section className="bg-slate-950 px-4 py-16 text-center text-white">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-3xl sm:text-4xl">Add your church to the count</h2>
          <p className="mt-4 text-lg text-slate-300">
            Every one of these Scriptures was put together by hand, by a
            local church like yours. We&rsquo;ll bring the pages and the
            equipment — your church brings the hands.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/contact"
              className="hover-lift rounded-lg bg-brand-500 px-8 py-4 text-lg font-bold text-white transition-colors hover:bg-brand-600"
            >
              Start a Project
            </Link>
            <Link
              href="/involvement"
              className="hover-lift rounded-lg border border-slate-600 px-8 py-4 text-lg font-semibold text-slate-200 transition-colors hover:bg-slate-800"
            >
              How it works
            </Link>
          </div>
          <p className="mt-10 text-sm text-slate-400">
            Seedline team:{" "}
            <Link href="/log" className="underline underline-offset-4 hover:text-white">
              log an assembly event
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
