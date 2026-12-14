'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { UI_STRINGS, getLocalized } from '@/lib/i18n/dictionaries';
import QuoteForm from '@/components/QuoteForm';

export default function BusinessDetailClient({
  business,
  allBusinesses,
}: {
  business: any;
  allBusinesses: any[];
}) {
  const { lang } = useLanguage();
  const t = UI_STRINGS[lang];
  const bizName = getLocalized(business.name, lang);

  return (
    <main className="min-h-screen bg-[#F4F7FB]">
      <section className="bg-[#0A1633] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <span className="text-xs font-bold uppercase tracking-wider text-[#14B8D4]">
            {getLocalized(business.tagline, lang)}
          </span>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-5xl">{bizName}</h1>
          <p className="mt-4 max-w-3xl text-slate-300">{getLocalized(business.full_description, lang)}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 grid gap-10 lg:grid-cols-5">
        <div className="lg:col-span-3 space-y-8">
          <div className="rounded-[8px] bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#0A1633]">{t.coreServices}</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {(business.services || []).map((srv: any, idx: number) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                  <span className="mt-1 h-2 w-2 rounded-full bg-[#14B8D4]" />
                  <span>{getLocalized(srv, lang)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[8px] bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#0A1633]">
              {t.whyChooseDivision} {bizName}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {(business.why_us || []).map((item: any, idx: number) => (
                <li key={idx} className="text-sm text-slate-700">
                  ✓ {getLocalized(item, lang)}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-2">
          <h2 className="mb-3 text-lg font-bold text-[#0A1633]">
            {t.requestQuoteFor} {bizName}
          </h2>
          <QuoteForm businesses={allBusinesses} defaultBusinessId={business.id} />
        </div>
      </section>
    </main>
  );
}
