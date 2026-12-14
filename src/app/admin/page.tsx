'use client';

import React, { useEffect, useState } from 'react';
import { createBrowserSupabase } from '@/lib/supabase/client';
import { MultilingualBusinessForm } from '@/components/MultilingualBusinessForm';

export default function AdminDashboardPage() {
  const supabase = createBrowserSupabase();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [tab, setTab] = useState<'inquiries' | 'businesses' | 'directives' | 'partners' | 'users' | 'settings'>('inquiries');

  const [inquiries, setInquiries] = useState<any[]>([]);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [directives, setDirectives] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUser(data.user);
        loadAdminData(data.user.id);
      }
    });
  }, []);

  async function loadAdminData(userId: string) {
    const { data: prof } = await supabase.from('admin_users').select('*').eq('id', userId).single();
    setProfile(prof);

    const [{ data: inq }, { data: biz }, { data: dir }, { data: stf }, { data: set }] = await Promise.all([
      supabase.from('inquiries').select('*').order('created_at', { ascending: false }),
      supabase.from('businesses').select('*').order('display_order'),
      supabase.from('directives').select('*').order('created_at', { ascending: false }),
      supabase.from('admin_users').select('*').order('created_at'),
      supabase.from('site_settings').select('*').eq('id', 1).single(),
    ]);

    setInquiries(inq || []);
    setBusinesses(biz || []);
    setDirectives(dir || []);
    setStaff(stf || []);
    setSettings(set);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setAuthError(error.message);
      return;
    }
    setUser(data.user);
    if (data.user) loadAdminData(data.user.id);
  }

  async function updateInquiryStatus(id: string, status: string) {
    await supabase.from('inquiries').update({ status }).eq('id', id);
    setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
  }

  function exportInquiriesCSV() {
    const headers = ['ID', 'Source', 'Business', 'Name', 'Company', 'Phone', 'Email', 'Status', 'Created'];
    const rows = inquiries.map((i) => [
      i.id,
      i.source_site,
      i.business_name_snapshot,
      i.full_name,
      i.company || '',
      i.phone || '',
      i.email,
      i.status,
      i.created_at,
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('
');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lyra-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A1633] px-4">
        <form onSubmit={handleLogin} className="w-full max-w-md space-y-4 rounded-[8px] bg-white p-8 shadow-xl">
          <h1 className="text-xl font-bold text-[#0A1633]">LYRA Admin Portal</h1>
          <p className="text-xs text-slate-500">Invite-only corporate administration with 2FA support.</p>
          {authError && <p className="text-xs font-semibold text-red-600">{authError}</p>}
          <div>
            <label className="block text-xs font-semibold">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-[8px] border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-[8px] border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button type="submit" className="w-full rounded-[8px] bg-[#F5B700] py-2.5 text-sm font-bold text-[#0A1633]">
            Sign In
          </button>
        </form>
      </div>
    );
  }

  const role = profile?.role || 'viewer';

  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      <header className="bg-[#0A1633] px-6 py-4 text-white flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold">LYRA Admin Command Center</h1>
          <p className="text-xs text-[#14B8D4]">
            Signed in as {profile?.email} • Role: <strong className="uppercase">{role}</strong>
          </p>
        </div>
        <button
          onClick={async () => {
            await supabase.auth.signOut();
            setUser(null);
          }}
          className="rounded border border-white/20 px-3 py-1.5 text-xs hover:bg-white/10"
        >
          Sign Out
        </button>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-6">
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
          {(['inquiries', 'businesses', 'directives', 'partners', 'users', 'settings'] as const).map((t) => {
            if ((t === 'users' || t === 'settings') && role !== 'owner') return null;
            return (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-[8px] px-4 py-2 text-xs font-bold uppercase ${
                  tab === t ? 'bg-[#0A1633] text-[#14B8D4]' : 'bg-white text-slate-700 border border-slate-200'
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>

        {tab === 'inquiries' && (
          <div className="mt-6 rounded-[8px] bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#0A1633]">Inquiries & Chatbot Leads ({inquiries.length})</h2>
              <button
                onClick={exportInquiriesCSV}
                className="rounded-[8px] bg-[#14B8D4] px-3 py-1.5 text-xs font-bold text-[#0A1633]"
              >
                Export CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b bg-slate-50 text-slate-600">
                  <tr>
                    <th className="p-2.5">Source</th>
                    <th className="p-2.5">Division</th>
                    <th className="p-2.5">Contact</th>
                    <th className="p-2.5">Route / Details</th>
                    <th className="p-2.5">Email Alert</th>
                    <th className="p-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {inquiries.map((inq) => (
                    <tr key={inq.id}>
                      <td className="p-2.5 font-semibold uppercase">{inq.source_site}</td>
                      <td className="p-2.5">{inq.business_name_snapshot}</td>
                      <td className="p-2.5">
                        <div className="font-bold">{inq.full_name}</div>
                        <div>{inq.email} • {inq.phone}</div>
                      </td>
                      <td className="p-2.5 max-w-xs truncate">{inq.origin} → {inq.destination} | {inq.message}</td>
                      <td className="p-2.5">
                        {inq.email_sent ? (
                          <span className="rounded bg-emerald-100 px-2 py-0.5 text-emerald-800">Sent</span>
                        ) : (
                          <span className="rounded bg-red-100 px-2 py-0.5 text-red-800">Failed</span>
                        )}
                      </td>
                      <td className="p-2.5">
                        <select
                          disabled={role === 'viewer'}
                          value={inq.status}
                          onChange={(e) => updateInquiryStatus(inq.id, e.target.value)}
                          className="rounded border px-2 py-1"
                        >
                          <option value="New">New</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Quoted">Quoted</option>
                          <option value="Closed">Closed</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'businesses' && (
          <div className="mt-6 rounded-[8px] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#0A1633] mb-4">Dynamic Businesses & Divisions</h2>
            <MultilingualBusinessForm onSaved={() => user && loadAdminData(user.id)} />
            <div className="mt-6">
            <div className="space-y-3">
              {businesses.map((b) => (
                <div key={b.id} className="flex items-center justify-between rounded border p-4">
                  <div>
                    <p className="font-bold text-[#0A1633]">{b.name?.en}</p>
                    <p className="text-xs text-slate-500">Slug: /{b.slug} • Type: {b.type}</p>
                  </div>
                  <span className={`rounded px-2.5 py-1 text-xs font-semibold ${b.is_visible ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200'}`}>
                    {b.is_visible ? 'Visible' : 'Hidden'}
                  </span>
                </div>
              ))}
            </div>
            </div>
          </div>
        )}

        {tab === 'users' && role === 'owner' && (
          <div className="mt-6 rounded-[8px] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#0A1633] mb-4">Team & Role Management (Owner Only)</h2>
            <div className="space-y-2">
              {staff.map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded border p-3 text-xs">
                  <div>
                    <span className="font-bold">{s.full_name}</span> ({s.email})
                  </div>
                  <span className="rounded bg-[#0A1633] px-2.5 py-1 font-bold uppercase text-[#14B8D4]">
                    {s.role}
                  </span>
                </div>
              ))}
            </div>
            </div>
          </div>
        )}

        {tab === 'settings' && role === 'owner' && settings && (
          <div className="mt-6 rounded-[8px] bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-[#0A1633]">Global Settings & Notification Recipients</h2>
            <p className="text-xs text-slate-600">
              Active Notification Emails: <strong>{(settings.notification_emails || []).join(', ')}</strong>
            </p>
            <p className="text-xs text-slate-600">
              AI Chatbot Enabled: <strong>{settings.chatbot_enabled ? 'Yes' : 'No'}</strong>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
