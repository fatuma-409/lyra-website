import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { z } from 'zod';
import { createServiceSupabase } from '@/lib/supabase/server';

const resend = new Resend(process.env.RESEND_API_KEY);

const inquirySchema = z.object({
  source_site: z.string().default('lyra'),
  inquiry_type: z.enum(['quote', 'contact', 'partner', 'chatbot_lead']).default('quote'),
  business_id: z.string().uuid().optional().nullable(),
  business_name_snapshot: z.string().optional().nullable(),
  service_type: z.string().optional().nullable(),
  full_name: z.string().min(2),
  company: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  email: z.string().email(),
  origin: z.string().optional().nullable(),
  destination: z.string().optional().nullable(),
  cargo_description: z.string().optional().nullable(),
  approx_weight_or_qty: z.string().optional().nullable(),
  message: z.string().optional().nullable(),
  attachment_url: z.string().url().optional().nullable(),
  page_url: z.string().optional().nullable(),
  website_hp: z.string().optional(), // Honeypot
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // 1. Honeypot check
    if (body.website_hp) {
      return NextResponse.json({ ok: true });
    }

    const parsed = inquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input fields', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const supabase = createServiceSupabase();

    // 2. Save to database FIRST (lead is never lost even if email fails)
    const { data: savedInquiry, error: dbError } = await supabase
      .from('inquiries')
      .insert({
        source_site: data.source_site,
        inquiry_type: data.inquiry_type,
        business_id: data.business_id || null,
        business_name_snapshot: data.business_name_snapshot || 'General Inquiry',
        service_type: data.service_type || null,
        full_name: data.full_name,
        company: data.company || null,
        phone: data.phone || null,
        email: data.email,
        origin: data.origin || null,
        destination: data.destination || null,
        cargo_description: data.cargo_description || null,
        approx_weight_or_qty: data.approx_weight_or_qty || null,
        message: data.message || null,
        attachment_url: data.attachment_url || null,
        page_url: data.page_url || null,
        status: 'New',
        email_sent: false,
      })
      .select()
      .single();

    if (dbError) {
      return NextResponse.json({ error: 'Database save failed' }, { status: 500 });
    }

    // 3. Fetch editable notification email list from site_settings
    const { data: settings } = await supabase
      .from('site_settings')
      .select('notification_emails')
      .eq('id', 1)
      .single();

    const recipients =
      settings?.notification_emails?.length
        ? settings.notification_emails
        : [process.env.DEFAULT_NOTIFICATION_EMAIL || 'fatumamuhammed409@gmail.com'];

    const adminRecordUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/admin/inquiries?id=${savedInquiry.id}`;

    // 4. Send team notification + visitor confirmation via Resend
    try {
      await resend.emails.send({
        from: process.env.EMAIL_FROM || 'LYRA Logistics <onboarding@resend.dev>',
        to: recipients,
        replyTo: data.email,
        subject: `New inquiry: ${data.business_name_snapshot || 'General'} from ${data.full_name}`,
        html: `
          <h2>New Lead Received (${data.source_site.toUpperCase()})</h2>
          <p><strong>Business / Division:</strong> ${data.business_name_snapshot || 'N/A'}</p>
          <p><strong>Service Type:</strong> ${data.service_type || 'N/A'}</p>
          <p><strong>Name:</strong> ${data.full_name}</p>
          <p><strong>Company:</strong> ${data.company || 'N/A'}</p>
          <p><strong>Phone:</strong> ${data.phone || 'N/A'}</p>
          <p><strong>Email:</strong> ${data.email}</p>
          <p><strong>Route:</strong> ${data.origin || '-'} &rarr; ${data.destination || '-'}</p>
          <p><strong>Cargo / Qty:</strong> ${data.cargo_description || '-'} (${data.approx_weight_or_qty || '-'})</p>
          <p><strong>Message:</strong><br/>${data.message || 'N/A'}</p>
          ${data.attachment_url ? `<p><strong>Attachment:</strong> <a href="${data.attachment_url}">Download File</a></p>` : ''}
          <p><strong>Page URL:</strong> ${data.page_url || 'N/A'}</p>
          <p><strong>Timestamp:</strong> ${new Date().toISOString()}</p>
          <hr/>
          <p><a href="${adminRecordUrl}">Open Inquiry in Admin Panel</a></p>
        `,
      });

      await resend.emails.send({
        from: process.env.EMAIL_FROM || 'LYRA Logistics <onboarding@resend.dev>',
        to: [data.email],
        subject: 'We received your request - LYRA Logistics & Trading PLC',
        html: `
          <p>Dear ${data.full_name},</p>
          <p>We received your request and will contact you soon.</p>
          <p>Best regards,<br/><strong>LYRA Logistics & Trading PLC</strong><br/>Connecting Markets. Moving the World.</p>
        `,
      });

      await supabase
        .from('inquiries')
        .update({ email_sent: true })
        .eq('id', savedInquiry.id);
    } catch (emailErr: any) {
      await supabase
        .from('inquiries')
        .update({ email_sent: false, email_error: emailErr?.message || 'Email dispatch failed' })
        .eq('id', savedInquiry.id);
    }

    return NextResponse.json({ ok: true, id: savedInquiry.id });
  } catch {
    return NextResponse.json({ error: 'Unexpected server error' }, { status: 500 });
  }
}
