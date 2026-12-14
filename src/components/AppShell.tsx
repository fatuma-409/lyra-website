'use client';

import React from 'react';
import Navbar from './Navbar';
import ChatWidget from './ChatWidget';
import { LanguageProvider, useLanguage } from '@/lib/i18n/LanguageContext';
import { UI_STRINGS, getLocalized, Lang } from '@/lib/i18n/dictionaries';

function ShellInner({ children, businesses }: { children: React.ReactNode; businesses: any[] }) {
  const { lang, setLang } = useLanguage();
  const t = UI_STRINGS[lang];

  return (
    <>
      <Navbar lang={lang} setLang={setLang} businesses={businesses} />
      {children}
      <footer className="bg-[#0A1633] text-slate-300 border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 grid gap-8 md:grid-cols-4 text-xs">
          <div>
            <p className="text-base font-bold text-white">LYRA Logistics & Trading PLC</p>
            <p className="mt-2 text-[#14B8D4] font-semibold">{t.brandLine}</p>
            <p className="mt-3">{t.footerAddress}</p>
          </div>
          <div>
            <p className="font-bold text-white uppercase">{t.footerDivisions}</p>
            <ul className="mt-2 space-y-1.5">
              {businesses.map((b) => (
                <li key={b.slug}>
                  <a href={`/businesses/${b.slug}`} className="hover:text-[#14B8D4]">
                    {getLocalized(b.name, lang)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-bold text-white uppercase">{t.footerQuickLinks}</p>
            <ul className="mt-2 space-y-1.5">
              <li><a href="/about" className="hover:text-[#14B8D4]">{t.about}</a></li>
              <li><a href="/services" className="hover:text-[#14B8D4]">{t.services}</a></li>
              <li><a href="/directives" className="hover:text-[#14B8D4]">{t.directives}</a></li>
              <li><a href="/partners" className="hover:text-[#14B8D4]">{t.partners}</a></li>
            </ul>
          </div>
          <div>
            <p className="font-bold text-white uppercase">{t.footerContactDesk}</p>
            <p className="mt-2">Email: info@lyralogistics.com</p>
            <p className="mt-1">{t.footerHours}</p>
            <a
              href="/contact"
              className="mt-4 inline-block rounded-[8px] bg-[#F5B700] px-4 py-2 font-bold text-[#0A1633]"
            >
              {t.requestQuote}
            </a>
          </div>
        </div>
      </footer>
      <ChatWidget lang={lang} />
    </>
  );
}

export default function AppShell({
  children,
  businesses,
  initialLang = 'en',
}: {
  children: React.ReactNode;
  businesses: any[];
  initialLang?: Lang;
}) {
  return (
    <LanguageProvider initialLang={initialLang}>
      <ShellInner businesses={businesses}>{children}</ShellInner>
    </LanguageProvider>
  );
}
