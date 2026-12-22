import Link from "next/link";
import site from "@/content/site.json";
import { GoalBar } from "@/components/TrackerCharts";
import { fmt } from "@/lib/tracker";
import { loadPublicSummary } from "@/lib/tracker-db";

// The homepage has one job: help a visiting pastor or church member
// understand what Seedline is in one scroll, and move them toward
// scheduling a project.

const quickFacts = [
  { label: "Cost per copy", value: "$0.18", note: "John & Romans" },
  { label: "First project", value: "10,000", note: "copies recommended" },
  { label: "Typical length", value: "2–3 days", note: "up to 5 for large runs" },
  { label: "Group size", value: "Any", note: "every age can help" },
];

const steps = [
  { title: "Collate", desc: "Gather the printed pages of the John & Romans into order." },
  { title: "Fold", desc: "Fold the covers that will hold each copy of Scripture." },
  { title: "Insert", desc: "Place the Scripture pages into their covers." },
  { title: "Staple", desc: "Bind each book securely down the spine." },
  { title: "Cut", desc: "Trim the finished books clean on the cutter." },
  { title: "Box", desc: "Pack the Scriptures for shipment around the world." },
];

// The progress strip reads live numbers from the assembly tracker. Refresh
// them at least hourly; logging an event on /log refreshes them at once.
export const revalidate = 3600;

export default async function Home() {
  // null if the tracker's database can't be reached — the strip just hides.
  const progress = await loadPublicSummary();

  return (
    <main className="flex-1">
      {/* Hero: what Seedline is, and the one thing we want you to do. */}
      <section className="relative overflow-hidden bg-slate-950 px-4 pb-14 pt-12 text-white sm:pb-20 sm:pt-16">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/60 to-slate-950" aria-hidden="true" />
        <div className="relative mx-auto max-w-4xl text-center">
          <h1 className="animate-rise animate-rise-1 text-5xl leading-none sm:text-7xl">
            The local church,<br className="hidden sm:block" />
            <span className="text-brand-400"> publishing the Word.</span>
          </h1>
          <p className="animate-rise animate-rise-2 mx-auto mt-5 max-w-2xl text-lg text-slate-300">
            Great Lakes Seedline gives your church hands-on involvement in
            Bible publishing — assembling John &amp; Romans Scriptures that go
            out to the world.
          </p>
          <div className="animate-rise animate-rise-3 mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/contact"
              className="hover-lift inline-block rounded-lg bg-brand-500 px-10 py-4 text-xl font-bold text-white shadow-lg transition-colors hover:bg-brand-600"
            >
              Start a Project
            </Link>
            <Link
              href="/about"
              className="hover-lift inline-block rounded-lg border border-slate-600 px-10 py-4 text-xl font-semibold text-slate-200 transition-colors hover:bg-slate-800"
            >
              What is Seedline?
            </Link>
          </div>
          <div className="animate-rise animate-rise-4 mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-3 text-left sm:grid-cols-4">
            {quickFacts.map((f) => (
              <div key={f.label} className="rounded-lg bg-slate-900/70 p-3 text-center backdrop-blur-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-brand-400">{f.label}</p>
                <p className="text-lg font-bold">{f.value}</p>
                <p className="text-xs text-slate-300">{f.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* This year's goal, live from the assembly tracker. */}
      {progress && (
        <section className="border-y border-slate-800 bg-navy px-4 py-8 text-white">
          <div className="mx-auto flex max-w-5xl flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
            <div className="flex-1">
              <p className="text-sm font-semibold uppercase tracking-wider text-brand-400">
                {progress.year} goal
              </p>
              <p className="mt-1 text-lg text-slate-200">
                {progress.total > 0 ? (
                  <>
                    <span className="font-display text-3xl text-white">{fmt(progress.total)}</span>{" "}
                    of {fmt(progress.goal)}{" "}
                    John &amp; Romans assembled so far
                  </>
                ) : (
                  <>
                    <span className="font-display text-3xl text-white">{fmt(progress.goal)}</span>{" "}
                    John &amp; Romans, assembled by local churches
                  </>
                )}
              </p>
              <div className="mt-3">
                <GoalBar summary={progress} size="sm" />
              </div>
            </div>
            <Link
              href="/progress"
              className="hover-lift shrink-0 rounded-lg border border-slate-600 px-6 py-3 text-center font-semibold text-slate-100 transition-colors hover:bg-slate-800"
            >
              Follow the progress →
            </Link>
          </div>
        </section>
      )}

      {/* What is Seedline all about? */}
      <section className="px-4 py-14">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl text-slate-900 sm:text-4xl">
            What is Seedline all about?
          </h2>
          <p className="mx-auto mt-5 max-w-3xl text-lg text-slate-600">
            Seedline is a means for the local church to have hands-on
            involvement with Bible publishing for the world. Instead of only
            giving toward Scripture distribution, your whole congregation —
            every age — gathers around the tables and assembles the books
            themselves. The finished Scriptures are then carried by
            missionaries and national pastors to people who have never owned
            one.
          </p>
          <p className="mt-6 text-xl font-bold text-slate-900">
            We like to say the work is{" "}
            <span className="text-brand-700">enjoyable</span>,{" "}
            <span className="text-brand-700">easy</span>, and{" "}
            <span className="text-brand-700">eternal</span>.
          </p>
        </div>
      </section>

      {/* The assembly line */}
      <section className="bg-slate-50 px-4 py-14">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl text-slate-900 sm:text-4xl">
            Six simple steps
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
            A Seedline project is a Scripture assembly line — and there is a
            place on it for everyone in your church.
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {steps.map((s, i) => (
              <div key={s.title} className="hover-lift rounded-xl border border-slate-200 bg-white p-6">
                <p className="font-display text-3xl text-brand-500" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 text-lg font-bold text-slate-900">{s.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Two ways to get involved */}
      <section className="px-4 py-14">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl text-slate-900 sm:text-4xl">
            Two ways your church can be involved
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="hover-lift rounded-xl border border-slate-200 bg-white p-8">
              <p className="text-sm font-bold uppercase tracking-wider text-brand-700">Level 1</p>
              <h3 className="mt-2 text-2xl font-bold text-slate-900">A Project Church</h3>
              <p className="mt-3 text-slate-600">
                A Seedline missionary comes to your church and oversees the
                assembly of the John &amp; Romans — bringing the printed
                materials and all the equipment needed.
              </p>
            </div>
            <div className="hover-lift rounded-xl border border-slate-200 bg-white p-8">
              <p className="text-sm font-bold uppercase tracking-wider text-brand-700">Level 2</p>
              <h3 className="mt-2 text-2xl font-bold text-slate-900">A Planted Church</h3>
              <p className="mt-3 text-slate-600">
                Your church invests in its own equipment and purchases
                Scriptures from Bearing Precious Seed on a regular basis for
                ongoing assembly.
              </p>
            </div>
          </div>
          <p className="mt-8 text-center">
            <Link href="/involvement" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
              Learn more about involvement →
            </Link>
          </p>
        </div>
      </section>

      {/* Scripture — the reason behind the work */}
      <section className="bg-slate-950 px-4 py-20 text-center text-white">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-brand-400">
            — Why we do it —
          </p>
          <blockquote className="font-accent mx-auto mt-8 max-w-2xl text-3xl sm:text-4xl">
            &ldquo;He that goeth forth and weepeth, bearing precious seed,
            shall doubtless come again with rejoicing, bringing his sheaves
            with him.&rdquo;
          </blockquote>
          <p className="mt-4 text-sm font-bold uppercase tracking-[0.2em] text-brand-400">
            Psalm 126:6
          </p>
          <p className="mx-auto mt-8 max-w-2xl text-slate-300">
            The seed is the Word of God. Every John &amp; Romans your church
            assembles is a seed planted in someone&rsquo;s hands — and
            eternity will show the harvest.
          </p>
        </div>
      </section>

      {/* Ministry of the church */}
      <section className="bg-slate-50 px-4 py-14">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 text-center">
          <h2 className="text-3xl text-slate-900 sm:text-4xl">
            A ministry of Faith Baptist Church
          </h2>
          <p className="max-w-2xl text-slate-600">
            Great Lakes Seedline is a ministry of {site.church.fullName} —
            a country church preaching the Word of God in Chelsea, Michigan.
            Seedline projects run out of the church building at{" "}
            {site.address.street}.
          </p>
          <a
            href={site.church.url}
            className="hover-lift rounded-lg border border-slate-300 px-8 py-4 font-semibold text-slate-700 transition-colors hover:bg-white"
          >
            Visit the church website →
          </a>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-white px-4 py-16 text-center">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            Ready to host a Seedline project?
          </h2>
          <p className="mt-4 text-lg text-slate-600">
            We&rsquo;ll bring the Scriptures and the equipment — your church
            brings the hands. Reach out and we&rsquo;ll help you plan it.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/contact"
              className="rounded-lg bg-brand-500 px-8 py-4 text-lg font-bold text-white transition-colors hover:bg-brand-600"
            >
              Contact Us
            </Link>
            <Link
              href="/faq"
              className="rounded-lg border border-slate-300 px-8 py-4 text-lg font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Common Questions
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
