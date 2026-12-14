'use client';

import React, { useState } from 'react';
import { createBrowserSupabase } from '@/lib/supabase/client';
import { Lang, SUPPORTED_LANGS } from '@/lib/i18n/dictionaries';

export function MultilingualBusinessForm({ onSaved }: { onSaved: () => void }) {
  const supabase = createBrowserSupabase();
  const [activeLang, setActiveLang] = useState<Lang>('en');
  const [slug, setSlug] = useState('');
  const [name, setName] = useState<Record<Lang, string>>({ en: '', am: '', om: '' });
  const [tagline, setTagline] = useState<Record<Lang, string>>({ en: '', am: '', om: '' });
  const [summary, setSummary] = useState<Record<Lang, string>>({ en: '', am: '', om: '' });
  const [fullDesc, setFullDesc] = useState<Record<Lang, string>>({ en: '', am: '', om: '' });
  const [saving, setSaving] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.en || !slug) return;
    setSaving(true);
    await supabase.from('businesses').insert({
      slug: slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
      name,
      tagline,
      short_summary: summary,
      full_description: fullDesc,
      type: 'internal',
      is_visible: true,
    });
    setSaving(false);
    setSlug('');
    setName({ en: '', am: '', om: '' });
    setTagline({ en: '', am: '', om: '' });
    setSummary({ en: '', am: '', om: '' });
    setFullDesc({ en: '', am: '', om: '' });
    onSaved();
  }

  return (
    <form onSubmit={handleCreate} className="mt-6 space-y-4 rounded-[8px] border border-slate-200 bg-[#F4F7FB] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-[#0A1633]">Add New Business / Division (Multilingual)</h3>
        <div className="flex gap-1">
          {SUPPORTED_LANGS.map((l) => (
            <button
              type="button"
              key={l.code}
              onClick={() => setActiveLang(l.code)}
              className={`rounded px-2.5 py-1 text-xs font-bold ${
                activeLang === l.code ? 'bg-[#0A1633] text-[#14B8D4]' : 'bg-white text-slate-700 border'
              }`}
            >
              {l.nativeLabel} ({l.code.toUpperCase()})
            </button>
          ))}
        </div>
      </div>

      <p className="text-[11px] text-slate-500">
        English (EN) is required as the default fallback. Amharic (AM) and Afaan Oromo (OM) automatically fall back to English if left blank.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold">URL Slug *</label>
          <input
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="e.g., cold-chain-logistics"
            className="mt-1 w-full rounded border bg-white px-3 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold">
            Business Name ({activeLang.toUpperCase()}) {activeLang === 'en' ? '*' : ''}
          </label>
          <input
            required={activeLang === 'en'}
            value={name[activeLang]}
            onChange={(e) => setName({ ...name, [activeLang]: e.target.value })}
            className="mt-1 w-full rounded border bg-white px-3 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold">Tagline ({activeLang.toUpperCase()})</label>
          <input
            value={tagline[activeLang]}
            onChange={(e) => setTagline({ ...tagline, [activeLang]: e.target.value })}
            className="mt-1 w-full rounded border bg-white px-3 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold">Short Summary ({activeLang.toUpperCase()})</label>
          <input
            value={summary[activeLang]}
            onChange={(e) => setSummary({ ...summary, [activeLang]: e.target.value })}
            className="mt-1 w-full rounded border bg-white px-3 py-1.5 text-xs"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold">Full Description ({activeLang.toUpperCase()})</label>
        <textarea
          rows={2}
          value={fullDesc[activeLang]}
          onChange={(e) => setFullDesc({ ...fullDesc, [activeLang]: e.target.value })}
          className="mt-1 w-full rounded border bg-white px-3 py-1.5 text-xs"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded-[8px] bg-[#F5B700] px-4 py-2 text-xs font-bold text-[#0A1633]"
      >
        {saving ? 'Saving...' : 'Save Division'}
      </button>
    </form>
  );
}
