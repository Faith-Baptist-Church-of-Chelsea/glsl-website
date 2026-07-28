import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import site from "@/content/site.json";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Great Lakes Seedline to schedule a Scripture assembly project at your church.",
};

export default function ContactPage() {
  const phoneHref = `tel:${site.phone.replace(/\D/g, "")}`;

  return (
    <main className="flex-1">
      <PageHero
        eyebrow="Contact"
        title="Let's plan your project"
        intro="Whether you're ready to schedule or just have questions, we'd love to hear from your church."
      />

      {/* Contact cards */}
      <section className="px-4 py-14">
        <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-3">
          <a
            href={`mailto:${site.emails.director}`}
            className="hover-lift rounded-xl border border-slate-200 bg-white p-6 text-center transition-shadow hover:shadow-lg"
          >
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">Email</p>
            <p className="mt-2 break-words font-bold text-slate-900">{site.emails.director}</p>
            <p className="mt-1 text-sm text-slate-600">Best for scheduling a project</p>
          </a>
          <a
            href={phoneHref}
            className="hover-lift rounded-xl border border-slate-200 bg-white p-6 text-center transition-shadow hover:shadow-lg"
          >
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">Phone</p>
            <p className="mt-2 font-bold text-slate-900">{site.phone}</p>
            <p className="mt-1 text-sm text-slate-600">Monday–Saturday, 9 AM – 5 PM</p>
          </a>
          <a
            href={site.address.mapsUrl}
            className="hover-lift rounded-xl border border-slate-200 bg-white p-6 text-center transition-shadow hover:shadow-lg"
          >
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">Visit</p>
            <p className="mt-2 font-bold text-slate-900">
              {site.address.street}
              <br />
              {site.address.city}, {site.address.state} {site.address.zip}
            </p>
            <p className="mt-1 text-sm text-slate-600">At {site.church.fullName}</p>
          </a>
        </div>
      </section>

      {/* Hours */}
      <section className="bg-slate-50 px-4 py-14">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl text-slate-900 sm:text-4xl">Hours</h2>
          <ul className="mx-auto mt-6 max-w-md space-y-2">
            {site.hours.map((h) => (
              <li key={h.days} className="flex justify-between rounded-lg bg-white px-5 py-3 text-slate-800">
                <span className="font-semibold">{h.days}</span>
                <span>{h.hours}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Map */}
      <section className="px-4 py-14">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl text-slate-900 sm:text-4xl">
            Find us
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
            Seedline operates out of {site.church.fullName}, just off I-94
            between Chelsea and Jackson.
          </p>
          <div className="mt-8 overflow-hidden rounded-xl border border-slate-200">
            <iframe
              title="Map to Great Lakes Seedline at Faith Baptist Church of Chelsea"
              src="https://www.google.com/maps?q=4030+Kalmbach+Rd,+Chelsea,+MI+48118&output=embed"
              className="h-96 w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </main>
  );
}
