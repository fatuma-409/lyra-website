'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { UI_STRINGS, getLocalized } from '@/lib/i18n/dictionaries';

export default function QuoteForm({
  businesses = [],
  defaultBusinessId = '',
  inquiryType = 'quote',
}: {
  businesses?: Array<{ id: string; name: Record<string, string> }>;
  defaultBusinessId?: string;
  inquiryType?: 'quote' | 'contact' | 'partner';
}) {
  const { lang } = useLanguage();
  const t = UI_STRINGS[lang];
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const bizId = formData.get('business_id') as string;
    const selectedBiz = businesses.find((b) => b.id === bizId);

    const payload = {
      source_site: process.env.NEXT_PUBLIC_SITE_ID || 'lyra',
      inquiry_type: inquiryType,
      business_id: bizId || null,
      business_name_snapshot: selectedBiz?.name?.en || 'General Inquiry',
      service_type: formData.get('service_type'),
      full_name: formData.get('full_name'),
      company: formData.get('company'),
      phone: formData.get('phone'),
      email: formData.get('email'),
      origin: formData.get('origin'),
      destination: formData.get('destination'),
      cargo_description: formData.get('cargo_description'),
      approx_weight_or_qty: formData.get('approx_weight_or_qty'),
      message: formData.get('message'),
      page_url: window.location.href,
      website_hp: formData.get('website_hp'),
    };

    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Submission failed');
      setSubmitted(true);
    } catch {
      setError(t.formError);
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-[8px] border border-[#14B8D4] bg-[#F4F7FB] p-6 text-center">
        <h3 className="text-lg font-bold text-[#0A1633]">{t.formSuccessTitle}</h3>
        <p className="mt-2 text-sm text-slate-700">{t.formSuccessBody}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-[8px] bg-white p-6 shadow-md border border-slate-100 text-[#111827]">
      <input type="text" name="website_hp" tabIndex={-1} autoComplete="off" className="hidden" />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-[#111827]">{t.formFullName}</label>
          <input required name="full_name" className="mt-1 w-full rounded-[8px] border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#111827]">{t.formCompany}</label>
          <input name="company" className="mt-1 w-full rounded-[8px] border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#111827]">{t.formPhone}</label>
          <input required name="phone" className="mt-1 w-full rounded-[8px] border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#111827]">{t.formEmail}</label>
          <input required type="email" name="email" className="mt-1 w-full rounded-[8px] border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#111827]">{t.formDivision}</label>
          <select
            name="business_id"
            defaultValue={defaultBusinessId}
            className="mt-1 w-full rounded-[8px] border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">{t.formSelectDivision}</option>
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {getLocalized(b.name, lang)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#111827]">{t.formServiceType}</label>
          <input
            name="service_type"
            placeholder={t.formServicePlaceholder}
            className="mt-1 w-full rounded-[8px] border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#111827]">{t.formOrigin}</label>
          <input name="origin" placeholder={t.formOriginPlaceholder} className="mt-1 w-full rounded-[8px] border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#111827]">{t.formDestination}</label>
          <input name="destination" placeholder={t.formDestinationPlaceholder} className="mt-1 w-full rounded-[8px] border border-slate-300 px-3 py-2 text-sm" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-[#111827]">{t.formCargoDesc}</label>
          <input name="cargo_description" className="mt-1 w-full rounded-[8px] border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#111827]">{t.formWeightQty}</label>
          <input name="approx_weight_or_qty" placeholder={t.formWeightPlaceholder} className="mt-1 w-full rounded-[8px] border border-slate-300 px-3 py-2 text-sm" />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#111827]">{t.formMessage}</label>
        <textarea name="message" rows={3} className="mt-1 w-full rounded-[8px] border border-slate-300 px-3 py-2 text-sm" />
      </div>

      {error && <p className="text-xs font-medium text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-[8px] bg-[#F5B700] py-3 text-sm font-bold text-[#0A1633] transition hover:brightness-95 disabled:opacity-50"
      >
        {submitting ? t.formSubmitting : t.formSubmit}
      </button>
    </form>
  );
}
