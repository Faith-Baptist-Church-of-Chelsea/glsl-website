import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import site from "@/content/site.json";

export const metadata: Metadata = {
  title: "Involvement",
  description:
    "Two levels of involvement for your church: host a Seedline project, or become a planted church with your own Scripture assembly equipment.",
};

export default function InvolvementPage() {
  return (
    <main className="flex-1">
      <PageHero
        eyebrow="Involvement"
        title="Two levels of involvement"
        intro="Every church starts somewhere. Most begin by hosting a single project — some go on to make Scripture assembly a permanent part of their ministry."
      />

      {/* Level 1 */}
      <section className="px-4 py-14">
        <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-brand-700">
              Level 1
            </p>
            <h2 className="mt-2 text-3xl text-slate-900 sm:text-4xl">
              A Project Church
            </h2>
            <p className="mt-5 text-lg text-slate-600">
              At this level, a Seedline missionary will come to your church
              and oversee the assembly of the John &amp; Romans. The
              missionary brings the printed materials and the equipment
              needed for the assembly — your church supplies the space and
              the willing hands.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "We bring the Scriptures, equipment, and know-how",
                "Your congregation does the assembly together",
                "A typical project runs 2–3 days",
                "Works for groups of any size, every age",
              ].map((item) => (
                <li key={item} className="flex gap-3 text-slate-700">
                  <span aria-hidden="true" className="mt-1 font-bold text-brand-500">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl bg-slate-900 p-8 text-white">
            <h3 className="text-xl font-bold">Best for</h3>
            <p className="mt-3 text-slate-300">
              Churches that want to taste the ministry first — a missions
              conference, a work week, or a weekend emphasis on the Word of
              God. Nearly every planted church started as a project church.
            </p>
            <Link
              href="/contact"
              className="hover-lift mt-6 inline-block rounded-lg bg-brand-500 px-6 py-3 font-bold text-white transition-colors hover:bg-brand-600"
            >
              Schedule a project
            </Link>
          </div>
        </div>
      </section>

      {/* Level 2 */}
      <section className="bg-slate-50 px-4 py-14">
        <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-2">
          <div className="order-last lg:order-first">
            <div className="rounded-xl bg-white p-8 shadow-sm">
              <h3 className="text-xl font-bold text-slate-900">Best for</h3>
              <p className="mt-3 text-slate-600">
                Churches ready to make Scripture publishing an ongoing
                ministry — assembling regularly, on their own schedule, as a
                standing part of their missions program.
              </p>
              <Link
                href="/contact"
                className="hover-lift mt-6 inline-block rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                Talk it through with us
              </Link>
            </div>
          </div>
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-brand-700">
              Level 2
            </p>
            <h2 className="mt-2 text-3xl text-slate-900 sm:text-4xl">
              A Planted Church
            </h2>
            <p className="mt-5 text-lg text-slate-600">
              At this level, a church invests in its own equipment and
              purchases Scriptures from{" "}
              <a
                href={site.partners.bearingPreciousSeed}
                className="font-semibold text-brand-700 underline-offset-4 hover:underline"
              >
                Bearing Precious Seed
              </a>{" "}
              on a regular basis for assembly. Seedline helps you get set up
              and stays alongside you as you grow.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-slate-950 px-4 py-16 text-center text-white">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-3xl sm:text-4xl">Not sure which fits?</h2>
          <p className="mt-4 text-slate-300">
            Start with a conversation. We&rsquo;ll walk you through what a
            project looks like in a church your size.
          </p>
          <Link
            href="/contact"
            className="hover-lift mt-8 inline-block rounded-lg bg-brand-500 px-8 py-4 text-lg font-bold text-white transition-colors hover:bg-brand-600"
          >
            Contact Us
          </Link>
        </div>
      </section>
    </main>
  );
}
