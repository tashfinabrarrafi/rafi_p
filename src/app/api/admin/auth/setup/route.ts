import crypto from 'node:crypto';
import {NextResponse} from 'next/server';
import {
  createSignedSession,
  getAuthState,
  hashPassword,
} from '@/lib/adminAuth';
import {getSupabaseAdmin, isSupabaseConfigured} from '@/lib/supabaseAdmin';

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          'Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.',
      },
      {status: 503},
    );
  }

  const state = await getAuthState();
  if (state.configured) {
    return NextResponse.json(
      {error: 'Admin credentials are already configured. Please sign in.'},
      {status: 403},
    );
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({error: 'Invalid request body.'}, {status: 400});
  }

  const username = String(body?.username || '').trim();
  const password = String(body?.password || '');

  if (username.length < 3 || username.length > 100) {
    return NextResponse.json(
      {error: 'Username or email must be 3–100 characters.'},
      {status: 400},
    );
  }
  if (password.length < 8 || password.length > 128) {
    return NextResponse.json(
      {error: 'Password must be between 8 and 128 characters.'},
      {status: 400},
    );
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(password, salt);
  const updatedAt = new Date().toISOString();

  const supabase = getSupabaseAdmin();
  const {data, error} = await supabase
    .from('admin_auth')
    .insert({
      id: 'primary',
      username,
      password_hash: passwordHash,
      salt,
      updated_at: updatedAt,
    })
    .select('updated_at')
    .single<{updated_at: string}>();

  if (error) {
    const status = error.code === '23505' ? 403 : 500;
    const message =
      error.code === '23505'
        ? 'Admin account has already been claimed.'
        : 'Could not save admin account. Ensure Supabase tables are created.';
    return NextResponse.json({error: message}, {status});
  }

  const token = createSignedSession(username, data.updated_at);
  return NextResponse.json({token, username}, {status: 201});
}
