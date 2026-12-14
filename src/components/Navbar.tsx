'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, X, Globe } from 'lucide-react';
import { Lang, UI_STRINGS } from '@/lib/i18n/dictionaries';

export default function Navbar({
  lang,
  setLang,
  businesses = [],
}: {
  lang: Lang;
  setLang: (l: Lang) => void;
  businesses?: Array<{ slug: string; name: Record<string, string>; type: string; external_url?: string }>;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = UI_STRINGS[lang];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0A1633] text-white shadow-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[#14B8D4] font-bold text-[#0A1633]">
            L
          </div>
          <div>
            <span className="block text-base font-bold tracking-wide">LYRA</span>
            <span className="block text-[10px] uppercase tracking-widest text-[#14B8D4]">
              Logistics & Trading PLC
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium lg:flex">
          <Link href="/" className="hover:text-[#14B8D4]">{t.home}</Link>
          <Link href="/about" className="hover:text-[#14B8D4]">{t.about}</Link>
          <div className="group relative">
            <Link href="/businesses" className="hover:text-[#14B8D4]">{t.businesses}</Link>
            {businesses.length > 0 && (
              <div className="invisible absolute left-0 top-full mt-2 w-64 rounded-[8px] bg-white p-2 text-[#111827] opacity-0 shadow-xl transition group-hover:visible group-hover:opacity-100">
                {businesses.map((b) =>
                  b.type === 'external' && b.external_url ? (
                    <a
                      key={b.slug}
                      href={b.external_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded px-3 py-2 text-xs font-semibold hover:bg-[#F4F7FB]"
                    >
                      {b.name[lang] || b.name.en} ↗
                    </a>
                  ) : (
                    <Link
                      key={b.slug}
                      href={`/businesses/${b.slug}`}
                      className="block rounded px-3 py-2 text-xs font-semibold hover:bg-[#F4F7FB]"
                    >
                      {b.name[lang] || b.name.en}
                    </Link>
                  )
                )}
              </div>
            )}
          </div>
          <Link href="/services" className="hover:text-[#14B8D4]">{t.services}</Link>
          <Link href="/partners" className="hover:text-[#14B8D4]">{t.partners}</Link>
          <Link href="/directives" className="hover:text-[#14B8D4]">{t.directives}</Link>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <div className="flex items-center gap-1 rounded-[8px] border border-white/20 px-2 py-1 text-xs">
            <Globe className="h-3.5 w-3.5 text-[#14B8D4]" />
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as Lang)}
              aria-label="Language Switcher"
              className="bg-transparent text-white focus:outline-none"
            >
              <option value="en" className="text-black">EN</option>
              <option value="am" className="text-black">አማ</option>
              <option value="om" className="text-black">OM</option>
            </select>
          </div>
          <Link
            href="/contact"
            className="rounded-[8px] bg-[#F5B700] px-4 py-2 text-sm font-bold text-[#0A1633] transition hover:brightness-95"
          >
            {t.requestQuote}
          </Link>
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded p-2 lg:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="space-y-2 border-t border-white/10 bg-[#0A1633] px-4 py-4 lg:hidden">
          <Link href="/" className="block py-1.5 text-sm">{t.home}</Link>
          <Link href="/about" className="block py-1.5 text-sm">{t.about}</Link>
          <Link href="/businesses" className="block py-1.5 text-sm">{t.businesses}</Link>
          <Link href="/services" className="block py-1.5 text-sm">{t.services}</Link>
          <Link href="/partners" className="block py-1.5 text-sm">{t.partners}</Link>
          <Link href="/directives" className="block py-1.5 text-sm">{t.directives}</Link>
          <div className="pt-2 flex items-center justify-between">
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as Lang)}
              className="rounded border border-white/20 bg-[#0A1633] px-2 py-1 text-xs"
            >
              <option value="en">English</option>
              <option value="am">አማርኛ</option>
              <option value="om">Afaan Oromoo</option>
            </select>
            <Link
              href="/contact"
              className="rounded-[8px] bg-[#F5B700] px-4 py-2 text-xs font-bold text-[#0A1633]"
            >
              {t.requestQuote}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
