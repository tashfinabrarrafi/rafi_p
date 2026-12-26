import {NextResponse} from 'next/server';
import {getValidSession} from '@/lib/adminAuth';
import {sanitizeCmsObject} from '@/lib/cmsValidation';
import {getSupabaseAdmin, isSupabaseConfigured} from '@/lib/supabaseAdmin';

export async function PUT(request: Request) {
  const session = await getValidSession(request);
  if (!session) {
    return NextResponse.json(
      {error: 'Unauthorized. Please sign in.'},
      {status: 401},
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {error: 'Supabase is not configured. Add your keys in .env.local.'},
      {status: 503},
    );
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({error: 'Invalid CMS payload.'}, {status: 400});
  }

  const incoming = body?.data;
  if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
    return NextResponse.json({error: 'Invalid CMS payload.'}, {status: 400});
  }

  const sanitized = sanitizeCmsObject(incoming) as Record<string, unknown>;
  const updatedAt = new Date().toISOString();
  sanitized.updatedAt = updatedAt;

  const supabase = getSupabaseAdmin();
  const {error} = await supabase.from('cms_content').upsert(
    {
      id: 'site',
      data: sanitized,
      updated_at: updatedAt,
    },
    {onConflict: 'id'},
  );

  if (error) {
    return NextResponse.json(
      {error: 'Could not save CMS data to Supabase.'},
      {status: 500},
    );
  }

  return NextResponse.json({ok: true, data: sanitized});
}
