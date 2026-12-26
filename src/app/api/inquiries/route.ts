import crypto from 'node:crypto';
import {NextResponse} from 'next/server';
import {checkInquiryRateLimit} from '@/lib/adminAuth';
import {getClientIp} from '@/lib/cmsValidation';
import {getSupabaseAdmin, isSupabaseConfigured} from '@/lib/supabaseAdmin';

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (!checkInquiryRateLimit(ip)) {
    return NextResponse.json(
      {error: 'Too many messages sent recently. Please try again in a few minutes.'},
      {status: 429},
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {error: 'Supabase is not configured yet. Add your keys in .env.local.'},
      {status: 503},
    );
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({error: 'Invalid request body.'}, {status: 400});
  }

  const rawSource = String(body?.source || '').trim();
  const source =
    rawSource === 'lets-talk' || rawSource === 'contact' ? rawSource : null;
  if (!source) {
    return NextResponse.json({error: 'Invalid inquiry source.'}, {status: 400});
  }

  const name =
    typeof body?.name === 'string' ? body.name.trim().slice(0, 120) : '';
  const contact =
    typeof body?.contact === 'string' ? body.contact.trim().slice(0, 180) : '';
  const subject =
    typeof body?.subject === 'string' ? body.subject.trim().slice(0, 240) : '';
  const message =
    typeof body?.message === 'string' ? body.message.trim().slice(0, 4000) : '';

  if (!contact) {
    return NextResponse.json(
      {error: 'Please provide an Email or WhatsApp contact.'},
      {status: 400},
    );
  }
  if (!message) {
    return NextResponse.json(
      {error: 'Please enter a message before sending.'},
      {status: 400},
    );
  }

  const id = `inq-${crypto.randomUUID()}`;
  const supabase = getSupabaseAdmin();
  const {error} = await supabase.from('inquiries').insert({
    id,
    source,
    name,
    contact,
    subject,
    message,
    read: false,
    archived: false,
    created_at: new Date().toISOString(),
  });

  if (error) {
    return NextResponse.json(
      {error: 'Could not save inquiry. Ensure Supabase tables are created.'},
      {status: 500},
    );
  }

  return NextResponse.json({ok: true, id}, {status: 201});
}
