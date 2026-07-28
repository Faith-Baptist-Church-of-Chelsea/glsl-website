"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { primaryLinks, startProject } from "@/lib/nav";

// Site-wide header, matching the Faith Baptist Church site. Client component
// only because the mobile menu needs open/closed state.
export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const close = () => setMobileOpen(false);

  const linkClass = (href: string) =>
    `rounded px-3 py-2 text-sm font-medium transition-colors ${
      pathname === href ? "text-white" : "text-slate-300 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-50 bg-navy/95 backdrop-blur supports-[backdrop-filter]:bg-navy/90">
      <nav
        aria-label="Main"
        className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-2 px-4"
      >
        <Link
          href="/"
          onClick={close}
          aria-label="Great Lakes Seedline — home"
          className="flex shrink-0 items-center gap-3"
        >
          {/* Light logo variant: slate gray recolored white for the navy bar */}
          <Image
            src="/images/logo-light.png"
            alt="Great Lakes Seedline — home"
            width={2424}
            height={624}
            priority
            className="h-11 w-auto sm:h-12"
          />
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-1 lg:flex">
          <Link href="/" className={linkClass("/")}>
            Home
          </Link>
          {primaryLinks.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass(l.href)}>
              {l.label}
            </Link>
          ))}
          <Link
            href={startProject.href}
            className="ml-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
          >
            {startProject.label}
          </Link>
        </div>

        {/* Mobile: CTA + hamburger */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href={startProject.href}
            onClick={close}
            className="rounded-lg bg-brand-500 px-3 py-2 text-sm font-semibold text-white"
          >
            Start
          </Link>
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((o) => !o)}
            className="rounded p-2 text-slate-200"
          >
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {mobileOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div id="mobile-menu" className="border-t border-white/10 bg-navy px-4 pb-6 pt-2 lg:hidden">
          <Link
            href={startProject.href}
            onClick={close}
            className="mt-2 block rounded-lg bg-brand-500 px-4 py-3 text-center text-base font-semibold text-white"
          >
            {startProject.label}
          </Link>
          <div className="mt-4 space-y-1">
            <Link href="/" onClick={close} className="block rounded px-2 py-2 text-base text-slate-200 hover:bg-white/10">
              Home
            </Link>
            {primaryLinks.map((l) => (
              <Link key={l.href} href={l.href} onClick={close} className="block rounded px-2 py-2 text-base text-slate-200 hover:bg-white/10">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
