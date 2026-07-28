import Link from "next/link";
import site from "@/content/site.json";
import { primaryLinks } from "@/lib/nav";

// Site-wide footer: contact info, hours, quick links — and the line that
// ties this site back to the church it belongs to.
export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-3">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
            Contact
          </h2>
          <address className="mt-4 space-y-2 text-sm not-italic">
            <p>
              <a href={site.address.mapsUrl} className="hover:text-white">
                {site.address.street}
                <br />
                {site.address.city}, {site.address.state} {site.address.zip}
              </a>
            </p>
            <p>
              <a href={`tel:${site.phone.replace(/\D/g, "")}`} className="hover:text-white">
                {site.phone}
              </a>
            </p>
            <p>
              <a href={`mailto:${site.emails.director}`} className="hover:text-white">
                {site.emails.director}
              </a>
            </p>
          </address>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
            Hours
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            {site.hours.map((h) => (
              <li key={h.days}>
                <span className="font-medium text-white">{h.days}</span> — {h.hours}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
            Quick Links
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            {primaryLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <a href={site.church.url} className="hover:text-white">
                {site.church.fullName}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-6 sm:flex-row sm:justify-between">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} {site.name} — All Rights Reserved
          </p>
          <p className="text-xs text-slate-400">
            A ministry of{" "}
            <a href={site.church.url} className="font-semibold text-slate-300 hover:text-white">
              {site.church.fullName}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
