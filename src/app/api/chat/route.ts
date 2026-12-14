import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { createServiceSupabase } from '@/lib/supabase/server';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MAX_MESSAGES_PER_SESSION = 20;

export async function POST(req: NextRequest) {
  try {
    const { sessionId, message, language = 'en', directiveSlug, pageUrl } = await req.json();

    if (!sessionId || !message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Invalid chat payload' }, { status: 400 });
    }

    const supabase = createServiceSupabase();

    // Check if chatbot is enabled
    const { data: settings } = await supabase
      .from('site_settings')
      .select('chatbot_enabled, contact_info')
      .eq('id', 1)
      .single();

    if (settings && settings.chatbot_enabled === false) {
      return NextResponse.json(
        { reply: 'Our virtual assistant is currently offline. Please use the Contact form or WhatsApp/Telegram to reach our team.' },
        { status: 200 }
      );
    }

    // Load or create session
    const { data: existingSession } = await supabase
      .from('chat_conversations')
      .select('*')
      .eq('session_id', sessionId)
      .single();

    const history: Array<{ role: 'user' | 'assistant'; content: string }> =
      existingSession?.messages || [];

    if (history.length >= MAX_MESSAGES_PER_SESSION) {
      return NextResponse.json({
        reply: 'You have reached the session message limit. Please click "Talk to a human" to connect directly with our Addis Ababa team.',
        limitReached: true,
      });
    }

    // Fetch dynamic knowledge base + businesses + published public directives
    const [{ data: kb }, { data: businesses }, { data: directives }] = await Promise.all([
      supabase.from('chatbot_knowledge').select('topic, content').eq('is_active', true),
      supabase.from('businesses').select('name, tagline, short_summary, services').eq('is_visible', true),
      supabase
        .from('directives')
        .select('slug, title, category, issuing_authority, reference_number, effective_date, status, summary')
        .eq('is_published', true)
        .eq('visibility', 'public')
        .order('effective_date', { ascending: false })
        .limit(15),
    ]);

    const systemPrompt = `You are the official AI Assistant for LYRA Logistics & Trading PLC (Addis Ababa, Ethiopia).
Tagline: "Connecting Markets. Moving the World."

STRICT RULES:
1. Answer ONLY using the provided Knowledge Base, Businesses, and Published Directives below.
2. NEVER state exact freight prices, customs duties, taxes, or guaranteed delivery dates—always say the LYRA team will confirm exact rates and timelines.
3. NEVER invent company facts. If the answer is not in the knowledge base, reply with: "I’m not sure, let me connect you with our team."
4. When explaining ANY directive, you MUST state its Effective Date and remind the visitor to confirm with the official source or the LYRA team.
5. Keep answers short, warm, clear, and friendly.
6. Reply in the visitor's language (English, Amharic, or Afaan Oromo). Current requested language: ${language}.
7. LEAD CAPTURE: When a visitor asks for a quote, a specific service, or to speak to someone, politely collect their Name, Phone or Email, Service needed, and Request details. Once you have all four pieces of information, output a JSON block at the very end of your message formatted strictly as:
   <LEAD_CAPTURE>{"full_name":"...","contact":"...","service_type":"...","message":"..."}</LEAD_CAPTURE>

CONTACT INFO:
${JSON.stringify(settings?.contact_info || {})}

KNOWLEDGE BASE:
${JSON.stringify(kb || [])}

BUSINESSES & DIVISIONS:
${JSON.stringify(businesses || [])}

PUBLISHED PUBLIC DIRECTIVES:
${JSON.stringify(directives || [])}
${directiveSlug ? `
CURRENT DIRECTIVE CONTEXT SLUG: ${directiveSlug}` : ''}`;

    const updatedHistory = [...history, { role: 'user' as const, content: message }];

    const completion = await anthropic.messages.create({
      model: process.env.CLAUDE_MODEL || 'claude-3-5-sonnet-latest',
      max_tokens: 550,
      system: systemPrompt,
      messages: updatedHistory,
    });

    let rawReply =
      completion.content[0]?.type === 'text'
        ? completion.content[0].text
        : 'I’m not sure, let me connect you with our team.';

    let leadCaptured = existingSession?.lead_captured || false;

    // Parse optional lead capture tag
    const leadMatch = rawReply.match(/<LEAD_CAPTURE>([\s\S]*?)<\/LEAD_CAPTURE>/);
    if (leadMatch) {
      rawReply = rawReply.replace(leadMatch[0], '').trim();
      try {
        const leadData = JSON.parse(leadMatch[1]);
        const isEmail = leadData.contact?.includes('@');
        await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/inquiries`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            source_site: process.env.NEXT_PUBLIC_SITE_ID || 'lyra',
            inquiry_type: 'chatbot_lead',
            service_type: leadData.service_type || 'Chatbot Inquiry',
            full_name: leadData.full_name || 'Chat Visitor',
            email: isEmail ? leadData.contact : 'chatlead@lyralogistics.com',
            phone: !isEmail ? leadData.contact : null,
            message: `${leadData.message || ''} (Contact provided: ${leadData.contact})`,
            page_url: pageUrl || '',
          }),
        });
        leadCaptured = true;
      } catch {}
    }

    const finalMessages = [...updatedHistory, { role: 'assistant' as const, content: rawReply }];

    if (existingSession) {
      await supabase
        .from('chat_conversations')
        .update({
          messages: finalMessages,
          message_count: finalMessages.length,
          language,
          lead_captured: leadCaptured,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existingSession.id);
    } else {
      await supabase.from('chat_conversations').insert({
        session_id: sessionId,
        source_site: process.env.NEXT_PUBLIC_SITE_ID || 'lyra',
        language,
        messages: finalMessages,
        message_count: finalMessages.length,
        lead_captured: leadCaptured,
      });
    }

    return NextResponse.json({ reply: rawReply, leadCaptured });
  } catch {
    return NextResponse.json(
      { reply: 'I’m not sure, let me connect you with our team.' },
      { status: 500 }
    );
  }
}
