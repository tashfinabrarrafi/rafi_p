import crypto from 'node:crypto';
import {NextResponse} from 'next/server';
import {
  createSignedSession,
  fetchStoredAdminAuth,
  getValidSession,
  hasEnvAdminOverride,
  hashPassword,
  verifyPassword,
} from '@/lib/adminAuth';
import {getSupabaseAdmin} from '@/lib/supabaseAdmin';

export async function POST(request: Request) {
  const session = await getValidSession(request);
  if (!session) {
    return NextResponse.json(
      {error: 'Unauthorized. Please sign in.'},
      {status: 401},
    );
  }

  if (hasEnvAdminOverride()) {
    return NextResponse.json(
      {
        error:
          'Admin credentials are managed by environment secrets (ADMIN_USERNAME / ADMIN_PASSWORD). Update them in your hosting environment settings.',
      },
      {status: 403},
    );
  }

  const stored = await fetchStoredAdminAuth();
  if (!stored) {
    return NextResponse.json(
      {error: 'Admin credentials not found.'},
      {status: 404},
    );
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({error: 'Invalid request body.'}, {status: 400});
  }

  const currentPassword = String(body?.currentPassword || '');
  const newUsername = String(body?.newUsername || stored.username).trim();
  const newPassword = String(body?.newPassword || '');

  if (!verifyPassword(currentPassword, stored.salt, stored.password_hash)) {
    return NextResponse.json(
      {error: 'Current password is incorrect.'},
      {status: 401},
    );
  }
  if (newUsername.length < 3 || newUsername.length > 100) {
    return NextResponse.json(
      {error: 'New username/email must be 3–100 characters.'},
      {status: 400},
    );
  }

  let nextSalt = stored.salt;
  let nextHash = stored.password_hash;
  if (newPassword) {
    if (newPassword.length < 8 || newPassword.length > 128) {
      return NextResponse.json(
        {error: 'New password must be between 8 and 128 characters.'},
        {status: 400},
      );
    }
    nextSalt = crypto.randomBytes(16).toString('hex');
    nextHash = hashPassword(newPassword, nextSalt);
  }

  const nextUpdatedAt = new Date().toISOString();
  const supabase = getSupabaseAdmin();
  const {data, error} = await supabase
    .from('admin_auth')
    .update({
      username: newUsername,
      password_hash: nextHash,
      salt: nextSalt,
      updated_at: nextUpdatedAt,
    })
    .eq('id', 'primary')
    .select('updated_at')
    .single<{updated_at: string}>();

  if (error) {
    return NextResponse.json(
      {error: 'Could not update credentials.'},
      {status: 500},
    );
  }

  const token = createSignedSession(newUsername, data.updated_at);
  return NextResponse.json({ok: true, username: newUsername, token});
}
