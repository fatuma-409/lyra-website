'use client';

import React, { useState, useEffect } from 'react';
import { MessageSquare, X, Send, UserCheck } from 'lucide-react';
import { Lang, UI_STRINGS } from '@/lib/i18n/dictionaries';

export default function ChatWidget({ lang = 'en', directiveSlug }: { lang?: Lang; directiveSlug?: string }) {
  const t = UI_STRINGS[lang];
  const [open, setOpen] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string; isGreeting?: boolean }>>([
    { role: 'assistant', content: t.chatGreeting, isGreeting: true },
  ]);

  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) => (m.isGreeting ? { ...m, content: UI_STRINGS[lang].chatGreeting } : m))
    );
  }, [lang]);

  useEffect(() => {
    let sid = localStorage.getItem('lyra_chat_session');
    if (!sid) {
      sid = crypto.randomUUID();
      localStorage.setItem('lyra_chat_session', sid);
    }
    setSessionId(sid);

    const handleOpenDirective = (e: any) => {
      setOpen(true);
      if (e.detail?.prompt) {
        setInput(e.detail.prompt);
      }
    };
    window.addEventListener('lyra:open-chat', handleOpenDirective);
    return () => window.removeEventListener('lyra:open-chat', handleOpenDirective);
  }, []);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          message: userMsg,
          language: lang,
          directiveSlug,
          pageUrl: window.location.href,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'I’m not sure, let me connect you with our team.' },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open LYRA AI Assistant"
          className="flex items-center gap-2 rounded-full bg-[#0A1633] px-5 py-3.5 text-white shadow-xl ring-2 ring-[#14B8D4] transition hover:scale-105"
        >
          <MessageSquare className="h-5 w-5 text-[#14B8D4]" />
          <span className="text-sm font-semibold">{t.askLyraAi}</span>
        </button>
      ) : (
        <div className="flex h-[480px] w-[350px] max-w-[92vw] flex-col overflow-hidden rounded-[8px] border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#0A1633] px-4 py-3 text-white">
            <div>
              <p className="text-sm font-bold">LYRA AI Assistant</p>
              <p className="text-[11px] text-[#14B8D4]">{t.brandLine}</p>
            </div>
            <button onClick={() => setOpen(false)} className="rounded p-1 hover:bg-white/10">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#F4F7FB] p-3 text-sm">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`max-w-[85%] rounded-[8px] px-3 py-2 leading-relaxed ${
                  m.role === 'user'
                    ? 'ml-auto bg-[#0A1633] text-white'
                    : 'bg-white text-[#111827] shadow-sm border border-slate-100'
                }`}
              >
                {m.content}
              </div>
            ))}
            {loading && <p className="text-xs text-slate-500">{t.chatTyping}</p>}
          </div>

          <div className="border-t border-slate-200 bg-slate-50 px-3 py-1.5 flex justify-between items-center">
            <a
              href="/contact"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633] hover:text-[#14B8D4]"
            >
              <UserCheck className="h-3.5 w-3.5 text-[#14B8D4]" />
              {t.talkToHuman}
            </a>
          </div>

          <form onSubmit={sendMessage} className="flex border-t border-slate-200 bg-white p-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.chatPlaceholder}
              className="flex-1 px-2 text-sm text-[#111827] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-[8px] bg-[#F5B700] p-2 text-[#0A1633] font-semibold hover:brightness-95 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
