import {NextResponse} from 'next/server';
import {
  checkLoginRateLimit,
  clearLoginFailures,
  createSignedSession,
  fetchStoredAdminAuth,
  getAuthState,
  getEnvAdminUsername,
  recordLoginFailure,
  safeEqualText,
  verifyPassword,
} from '@/lib/adminAuth';
import {getClientIp} from '@/lib/cmsValidation';

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (!checkLoginRateLimit(ip)) {
    return NextResponse.json(
      {error: 'Too many login attempts. Please wait 15 minutes and try again.'},
      {status: 429},
    );
  }

  const state = await getAuthState();
  if (!state.configured) {
    return NextResponse.json(
      {error: 'Admin account has not been set up yet.'},
      {status: 409},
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
  if (!username || !password) {
    return NextResponse.json(
      {error: 'Please enter both username/email and password.'},
      {status: 400},
    );
  }

  let valid = false;
  let resolvedUser = state.username || 'admin';
  let version = state.updatedAt || 'v1';

  if (state.envOverride) {
    const envUser = getEnvAdminUsername();
    const envPass = String(process.env.ADMIN_PASSWORD || '');
    const userOk = safeEqualText(username.toLowerCase(), envUser.toLowerCase());
    const passOk = safeEqualText(password, envPass);
    valid = userOk && passOk;
    resolvedUser = envUser;
    version = 'env';
  } else {
    const stored = await fetchStoredAdminAuth();
    if (stored && stored.username && stored.password_hash && stored.salt) {
      const userOk = safeEqualText(
        username.toLowerCase(),
        stored.username.toLowerCase(),
      );
      const passOk = verifyPassword(password, stored.salt, stored.password_hash);
      valid = userOk && passOk;
      resolvedUser = stored.username;
      version = stored.updated_at;
    }
  }

  if (!valid) {
    recordLoginFailure(ip);
    return NextResponse.json(
      {error: 'Invalid username/email or password.'},
      {status: 401},
    );
  }

  clearLoginFailures(ip);
  const token = createSignedSession(resolvedUser, version);
  return NextResponse.json({token, username: resolvedUser});
}
