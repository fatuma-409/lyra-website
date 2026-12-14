'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, ShieldCheck, Globe2, Layers, Cpu, Handshake, Clock } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import {
  UI_STRINGS,
  MODEL_STEPS_I18N,
  CORRIDORS_I18N,
  WHY_LYRA_I18N,
  getLocalized,
} from '@/lib/i18n/dictionaries';
import QuoteForm from './QuoteForm';

export default function HomeClient({
  businesses,
  directives,
  partners,
}: {
  businesses: any[];
  directives: any[];
  partners: any[];
}) {
  const { lang } = useLanguage();
  const t = UI_STRINGS[lang];
  const modelSteps = MODEL_STEPS_I18N[lang];
  const corridors = CORRIDORS_I18N[lang];
  const whyLyra = WHY_LYRA_I18N[lang];
  const icons = [Layers, Globe2, ShieldCheck, Cpu, Clock, Handshake];

  return (
    <main className="min-h-screen bg-[#F4F7FB] text-[#111827]">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#0A1633] py-20 text-white lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-3xl">
            <span className="inline-block rounded-full bg-[#14B8D4]/15 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#14B8D4] uppercase">
              {t.heroBadge}
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              {t.brandLine}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
              {t.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/contact"
                className="rounded-[8px] bg-[#F5B700] px-6 py-3.5 text-sm font-bold text-[#0A1633] shadow-lg transition hover:brightness-95"
              >
                {t.requestQuote}
              </Link>
              <Link
                href="/businesses"
                className="rounded-[8px] border border-[#14B8D4] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#14B8D4]/10"
              >
                {t.exploreBusinesses}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* DYNAMIC BUSINESS DIVISIONS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#14B8D4]">{t.corporateDivisions}</p>
            <h2 className="mt-1 text-2xl font-bold text-[#0A1633] sm:text-3xl">{t.businesses}</h2>
          </div>
          <Link href="/businesses" className="text-sm font-semibold text-[#0A1633] hover:text-[#14B8D4]">
            {t.viewAllDivisions}
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {businesses.map((biz: any) => (
            <div
              key={biz.id}
              className="flex flex-col justify-between rounded-[8px] border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <div>
                <span className="inline-block rounded bg-[#0A1633] px-2.5 py-1 text-[11px] font-semibold text-[#14B8D4]">
                  {getLocalized(biz.tagline, lang)}
                </span>
                <h3 className="mt-4 text-xl font-bold text-[#0A1633]">{getLocalized(biz.name, lang)}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {getLocalized(biz.short_summary, lang)}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100">
                {biz.type === 'external' && biz.external_url ? (
                  <a
                    href={biz.external_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0A1633] hover:text-[#14B8D4]"
                  >
                    {t.visitPortal} <ArrowRight className="h-4 w-4" />
                  </a>
                ) : (
                  <Link
                    href={`/businesses/${biz.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0A1633] hover:text-[#14B8D4]"
                  >
                    {t.exploreDivision} <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* INTEGRATED MODEL STRIP */}
      <section className="bg-[#0A1633] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-wider text-[#14B8D4]">{t.endToEndArch}</p>
          <h2 className="mt-1 text-xl font-bold sm:text-2xl">{t.integratedModelTitle}</h2>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {modelSteps.map((step, i) => (
              <React.Fragment key={step}>
                <span className="rounded-[8px] border border-[#14B8D4]/40 bg-white/5 px-3.5 py-2 text-xs font-semibold">
                  {step}
                </span>
                {i < modelSteps.length - 1 && <span className="text-[#14B8D4] font-bold">→</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* WHY LYRA & TRADE CORRIDORS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#14B8D4]">{t.whyChooseUs}</p>
            <h2 className="mt-1 text-2xl font-bold text-[#0A1633]">{t.whyChooseTitle}</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {whyLyra.map((item, idx) => {
                const Icon = icons[idx % icons.length];
                return (
                  <div key={item.title} className="rounded-[8px] bg-white p-4 shadow-sm border border-slate-100">
                    <Icon className="h-5 w-5 text-[#14B8D4]" />
                    <h3 className="mt-2 text-sm font-bold text-[#0A1633]">{item.title}</h3>
                    <p className="mt-1 text-xs text-slate-600">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#14B8D4]">{t.globalReach}</p>
            <h2 className="mt-1 text-2xl font-bold text-[#0A1633]">{t.activeCorridorsTitle}</h2>
            <div className="mt-6 space-y-3">
              {corridors.map((c) => (
                <div key={c.name} className="rounded-[8px] border-l-4 border-[#14B8D4] bg-white p-4 shadow-sm">
                  <h3 className="text-sm font-bold text-[#0A1633]">{c.name}</h3>
                  <p className="mt-1 text-xs text-slate-600">{c.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* LATEST DIRECTIVES STRIP */}
      <section className="border-y border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#14B8D4]">{t.regulatoryIntel}</p>
              <h2 className="mt-1 text-2xl font-bold text-[#0A1633]">{t.latestDirectives}</h2>
            </div>
            <Link href="/directives" className="text-sm font-semibold text-[#0A1633] hover:text-[#14B8D4]">
              {t.allDirectives}
            </Link>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {directives.length > 0 ? (
              directives.map((d: any) => (
                <div key={d.id} className="rounded-[8px] border border-slate-200 bg-[#F4F7FB] p-5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="rounded bg-[#0A1633] px-2 py-0.5 font-semibold text-[#14B8D4]">{d.category}</span>
                    <span className="text-slate-500">
                      {t.effective}: {d.effective_date}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-[#0A1633]">{getLocalized(d.title, lang)}</h3>
                  <p className="mt-2 line-clamp-2 text-xs text-slate-600">{getLocalized(d.summary, lang)}</p>
                  <Link href={`/directives/${d.slug}`} className="mt-4 inline-block text-xs font-bold text-[#0A1633] hover:text-[#14B8D4]">
                    {t.readMore}
                  </Link>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500 col-span-3">{t.noDirectivesFallback}</p>
            )}
          </div>
        </div>
      </section>

      {/* PARTNERS STRIP & QUICK INQUIRY */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        {partners.length > 0 && (
          <div className="mb-16">
            <p className="text-xs font-bold uppercase tracking-wider text-[#14B8D4]">{t.ecosystem}</p>
            <h2 className="mt-1 text-2xl font-bold text-[#0A1633]">{t.partnersTitle}</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
              {partners.map((p: any) => (
                <a
                  key={p.id}
                  href={p.url}
                  target={p.open_in_new_tab ? '_blank' : '_self'}
                  rel="noopener noreferrer"
                  className="rounded-[8px] border border-slate-200 bg-white p-4 shadow-sm transition hover:border-[#14B8D4]"
                >
                  <p className="font-bold text-[#0A1633]">{p.name}</p>
                  <p className="mt-1 text-xs text-slate-600">{getLocalized(p.description, lang)}</p>
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="grid gap-8 rounded-[8px] bg-[#0A1633] p-8 text-white lg:grid-cols-5">
          <div className="lg:col-span-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#14B8D4]">{t.startMoving}</span>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">{t.tailoredQuoteTitle}</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{t.tailoredQuoteDesc}</p>
          </div>
          <div className="lg:col-span-3">
            <QuoteForm businesses={businesses} />
          </div>
        </div>
      </section>
    </main>
  );
}
