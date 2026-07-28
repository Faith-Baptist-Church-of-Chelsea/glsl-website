import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import site from "@/content/site.json";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Common questions about hosting a Seedline project — cost, project size, group size, and how long a project takes.",
};

const faqs = [
  {
    q: "What is the cost to the church?",
    a: "The average cost is about $0.18 per John & Romans.",
  },
  {
    q: "How many John & Romans should a church assemble for their first project?",
    a: "We recommend 10,000, but this number can vary depending on the size of the church and number of volunteers.",
  },
  {
    q: "How many people are needed for the project?",
    a: "We can accommodate groups of any size.",
  },
  {
    q: "What is the length of time for a typical Seedline project?",
    a: "The normal project is 2–3 days, but can last as many as 5 days depending on the number of Scriptures being assembled.",
  },
];

export default function FaqPage() {
  return (
    <main className="flex-1">
      <PageHero
        eyebrow="FAQ"
        title="Common questions"
        intro="What pastors and ministry leaders usually ask before hosting their first Seedline project."
      />

      <section className="px-4 py-14">
        <div className="mx-auto max-w-3xl">
          <ul className="space-y-6">
            {faqs.map((f) => (
              <li key={f.q} className="rounded-xl border-l-4 border-brand-500 bg-slate-50 p-6">
                {/* Inline style: the global `main h2` display rule is unlayered
                    CSS, so Tailwind utilities can't override it. Questions
                    should read as sentences, not condensed uppercase. */}
                <h2
                  className="text-lg font-bold text-slate-900"
                  style={{ fontFamily: "var(--font-sans)", textTransform: "none", letterSpacing: 0 }}
                >
                  {f.q}
                </h2>
                <p className="mt-2 text-slate-600">{f.a}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-slate-50 px-4 py-14 text-center">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-3xl text-slate-900 sm:text-4xl">
            Still have a question?
          </h2>
          <p className="mt-4 text-lg text-slate-600">
            If your question wasn&rsquo;t answered above, we&rsquo;d be glad
            to help directly.
          </p>
          <a
            href={`mailto:${site.emails.questions}`}
            className="hover-lift mt-8 inline-block rounded-lg bg-brand-500 px-8 py-4 text-lg font-bold text-white transition-colors hover:bg-brand-600"
          >
            Email {site.emails.questions}
          </a>
        </div>
      </section>
    </main>
  );
}
