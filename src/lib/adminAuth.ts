import crypto from 'node:crypto';
import {
  getSupabaseAdmin,
  getSupabaseServiceRoleKey,
  isSupabaseConfigured,
} from './supabaseAdmin';

export interface StoredAuthRow {
  id: string;
  username: string;
  password_hash: string;
  salt: string;
  updated_at: string;
}

interface SessionPayload {
  u: string;
  exp: number;
  v: string;
}

const SESSION_TTL_MS = 1000 * 60 * 60 * 24;
const MAX_LOGIN_ATTEMPTS = 12;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_INQUIRY_ATTEMPTS = 15;
const INQUIRY_WINDOW_MS = 15 * 60 * 1000;

const loginAttempts = new Map<string, {count: number; resetAt: number}>();
const inquiryAttempts = new Map<string, {count: number; resetAt: number}>();

let ephemeralFallbackSecret: string | null = null;

function getSessionSecret(): string {
  const envSecret = (process.env.SESSION_SECRET || '').trim();
  if (envSecret) return envSecret;
  const serviceKey = getSupabaseServiceRoleKey();
  if (serviceKey) {
    return crypto
      .createHash('sha256')
      .update(`session:${serviceKey}`)
      .digest('hex');
  }
  if (!ephemeralFallbackSecret) {
    ephemeralFallbackSecret = crypto.randomBytes(32).toString('hex');
  }
  return ephemeralFallbackSecret;
}

export function hasEnvAdminOverride(): boolean {
  return Boolean((process.env.ADMIN_PASSWORD || '').trim());
}

export function getEnvAdminUsername(): string {
  return (process.env.ADMIN_USERNAME || 'admin').trim();
}

export function hashPassword(password: string, saltHex: string): string {
  return crypto.scryptSync(password, saltHex, 64).toString('hex');
}

export function safeEqualText(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyPassword(
  password: string,
  saltHex: string,
  expectedHex: string,
): boolean {
  const derived = crypto.scryptSync(password, saltHex, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function createSignedSession(username: string, version: string): string {
  const payload: SessionPayload = {
    u: username,
    exp: Date.now() + SESSION_TTL_MS,
    v: version,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('hex');
  return `${encoded}.${sig}`;
}

export function extractBearerToken(request: Request): string | null {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return token || null;
}

export async function fetchStoredAdminAuth(): Promise<StoredAuthRow | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = getSupabaseAdmin();
  const {data, error} = await supabase
    .from('admin_auth')
    .select('id, username, password_hash, salt, updated_at')
    .eq('id', 'primary')
    .maybeSingle<StoredAuthRow>();
  if (error) {
    throw new Error(error.message);
  }
  return data ?? null;
}

export async function getAuthState(): Promise<{
  configured: boolean;
  envOverride: boolean;
  username: string | null;
  updatedAt: string | null;
}> {
  if (hasEnvAdminOverride()) {
    return {
      configured: true,
      envOverride: true,
      username: getEnvAdminUsername(),
      updatedAt: 'env',
    };
  }
  const stored = await fetchStoredAdminAuth();
  if (stored && stored.username && stored.password_hash && stored.salt) {
    return {
      configured: true,
      envOverride: false,
      username: stored.username,
      updatedAt: stored.updated_at,
    };
  }
  return {
    configured: false,
    envOverride: false,
    username: null,
    updatedAt: null,
  };
}

export async function getValidSession(
  request: Request,
): Promise<{token: string; username: string} | null> {
  const token = extractBearerToken(request);
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('hex');
  if (!safeEqualText(sig, expectedSig)) return null;

  let payload: SessionPayload;
  try {
    payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8'),
    ) as SessionPayload;
  } catch {
    return null;
  }

  if (
    !payload ||
    typeof payload.u !== 'string' ||
    typeof payload.exp !== 'number' ||
    typeof payload.v !== 'string' ||
    Date.now() > payload.exp
  ) {
    return null;
  }

  if (hasEnvAdminOverride()) {
    if (payload.v !== 'env') return null;
    return {token, username: payload.u};
  }

  const stored = await fetchStoredAdminAuth().catch(() => null);
  if (!stored || stored.updated_at !== payload.v) {
    return null;
  }
  return {token, username: stored.username};
}

export function checkLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) return true;
  return entry.count < MAX_LOGIN_ATTEMPTS;
}

export function recordLoginFailure(ip: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, {count: 1, resetAt: now + LOGIN_WINDOW_MS});
    return;
  }
  entry.count += 1;
}

export function clearLoginFailures(ip: string): void {
  loginAttempts.delete(ip);
}

export function checkInquiryRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = inquiryAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    inquiryAttempts.set(ip, {count: 1, resetAt: now + INQUIRY_WINDOW_MS});
    return true;
  }
  if (entry.count >= MAX_INQUIRY_ATTEMPTS) return false;
  entry.count += 1;
  return true;
}
