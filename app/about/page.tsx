import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import site from "@/content/site.json";

export const metadata: Metadata = {
  title: "About",
  description:
    "Seedline is a means for the local church to have hands-on involvement with Bible publishing for the world — assembling John & Romans Scriptures for distribution.",
};

const tasks = [
  "Collating printed pages",
  "Folding covers",
  "Inserting Scripture into covers",
  "Stapling",
  "Cutting the finished books",
  "Boxing for distribution",
];

export default function AboutPage() {
  return (
    <main className="flex-1">
      <PageHero
        eyebrow="About"
        title="What is Seedline?"
        intro="A means for the local church to have hands-on involvement with Bible publishing for the world."
      />

      {/* The heart of it */}
      <section className="px-4 py-14">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl text-slate-900 sm:text-4xl">
            Hands-on Bible publishing
          </h2>
          <p className="mt-5 text-lg text-slate-600">
            Most Scripture distribution asks a church to give money. Seedline
            asks a church to give an afternoon. A Seedline project turns your
            fellowship hall into a Scripture assembly line, where members of
            every age put together John &amp; Romans — the Gospel of John and
            the book of Romans bound as one small book, the portions of
            Scripture most used in personal evangelism around the world.
          </p>
          <p className="mt-4 text-lg text-slate-600">
            The finished Scriptures are boxed and sent out to missionaries and
            national pastors, who place them directly into the hands of people
            who may never have owned any part of the Bible.
          </p>
        </div>
      </section>

      {/* What the work looks like */}
      <section className="bg-slate-50 px-4 py-14">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-center text-3xl text-slate-900 sm:text-4xl">
            The work of a project
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
            Every task is simple enough for children and seniors alike:
          </p>
          <ul className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-2">
            {tasks.map((t) => (
              <li key={t} className="rounded-xl border-l-4 border-brand-500 bg-white p-4 font-medium text-slate-800">
                {t}
              </li>
            ))}
          </ul>
          <p className="mt-8 text-center text-xl font-bold text-slate-900">
            Enjoyable. Easy. Eternal.
          </p>
        </div>
      </section>

      {/* Partners */}
      <section className="px-4 py-14">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl text-slate-900 sm:text-4xl">Our partners</h2>
          <p className="mx-auto mt-5 text-lg text-slate-600">
            Great Lakes Seedline works alongside{" "}
            <a
              href={site.partners.bearingPreciousSeed}
              className="font-semibold text-brand-700 underline-offset-4 hover:underline"
            >
              Bearing Precious Seed
            </a>
            , the local-church Scripture printing ministry that supplies the
            printed pages our projects assemble, and with the network of
            Seedline churches across the region.
          </p>
        </div>
      </section>

      {/* Ministry of the church */}
      <section className="bg-slate-900 px-4 py-16 text-center text-white">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-400">
            Our home church
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl">
            A ministry of Faith Baptist Church
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-slate-300">
            Great Lakes Seedline is a ministry of {site.church.fullName},
            located at {site.address.street}, {site.address.city},{" "}
            {site.address.state} {site.address.zip}.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a
              href={site.church.url}
              className="hover-lift rounded-lg bg-brand-500 px-8 py-4 font-bold text-white transition-colors hover:bg-brand-600"
            >
              Visit the church website
            </a>
            <Link
              href="/involvement"
              className="hover-lift rounded-lg border border-slate-600 px-8 py-4 font-semibold text-slate-200 transition-colors hover:bg-slate-800"
            >
              How to get involved
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
