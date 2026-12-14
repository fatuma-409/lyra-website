'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { UI_STRINGS, getLocalized } from '@/lib/i18n/dictionaries';

export default function DirectiveDetailClient({ directive }: { directive: any }) {
  const { lang } = useLanguage();
  const t = UI_STRINGS[lang];
  const title = getLocalized(directive.title, lang);

  function openChatWithDirective() {
    window.dispatchEvent(
      new CustomEvent('lyra:open-chat', {
        detail: {
          prompt: `Explain directive ${directive.reference_number}: ${title}`,
        },
      })
    );
  }

  return (
    <main className="min-h-screen bg-[#F4F7FB] py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="rounded-[8px] bg-white p-8 shadow-sm border border-slate-200">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="rounded bg-[#0A1633] px-2.5 py-1 font-bold text-[#14B8D4]">{directive.category}</span>
            <span className="rounded bg-slate-100 px-2.5 py-1 font-semibold">
              {t.status}: {directive.status}
            </span>
            <span className="font-semibold text-slate-700">
              {t.ref}: {directive.reference_number}
            </span>
            <span className="font-bold text-[#0A1633]">
              {t.effective}: {directive.effective_date}
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-extrabold text-[#0A1633] sm:text-3xl">{title}</h1>
          <p className="mt-1 text-xs text-slate-500">
            {t.issuingAuthority}: {directive.issuing_authority} • {t.published}: {directive.publication_date}
          </p>

          <div className="mt-6 rounded-[8px] border-l-4 border-[#F5B700] bg-amber-50 p-4 text-xs font-medium text-amber-950">
            {t.disclaimer}
          </div>

          <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
            <h2 className="text-lg font-bold text-[#0A1633]">{t.plainSummary}</h2>
            <p>{getLocalized(directive.summary, lang)}</p>

            <h2 className="pt-2 text-lg font-bold text-[#0A1633]">{t.whatMeansForImporters}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded bg-[#F4F7FB] p-4">
                <p className="font-bold text-[#0A1633]">{t.whoAffected}</p>
                <p className="mt-1 text-xs">{getLocalized(directive.importer_impact?.who_affected, lang)}</p>
              </div>
              <div className="rounded bg-[#F4F7FB] p-4">
                <p className="font-bold text-[#0A1633]">{t.whatChanges}</p>
                <p className="mt-1 text-xs">{getLocalized(directive.importer_impact?.what_changes, lang)}</p>
              </div>
              <div className="rounded bg-[#F4F7FB] p-4">
                <p className="font-bold text-[#0A1633]">{t.whatToDo}</p>
                <p className="mt-1 text-xs">{getLocalized(directive.importer_impact?.what_to_do, lang)}</p>
              </div>
              <div className="rounded bg-[#F4F7FB] p-4">
                <p className="font-bold text-[#0A1633]">{t.practicalExample}</p>
                <p className="mt-1 text-xs">{getLocalized(directive.importer_impact?.examples, lang)}</p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3 border-t pt-6">
            <button
              type="button"
              onClick={openChatWithDirective}
              className="rounded-[8px] bg-[#0A1633] px-4 py-2.5 text-xs font-bold text-[#14B8D4]"
            >
              {t.askAboutDirective}
            </button>
            {directive.pdf_url && (
              <a
                href={directive.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-[8px] border border-[#0A1633] px-4 py-2.5 text-xs font-bold text-[#0A1633]"
              >
                {t.downloadOriginalPdf}
              </a>
            )}
            <Link
              href="/contact"
              className="rounded-[8px] bg-[#F5B700] px-4 py-2.5 text-xs font-bold text-[#0A1633]"
            >
              {t.requestConsultation}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
