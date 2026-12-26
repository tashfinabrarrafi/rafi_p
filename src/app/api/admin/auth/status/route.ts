import {connection, NextResponse} from 'next/server';
import {getAuthState, getValidSession, hasEnvAdminOverride} from '@/lib/adminAuth';
import {isSupabaseConfigured} from '@/lib/supabaseAdmin';

export async function GET(request: Request) {
  await connection();

  if (!isSupabaseConfigured() && !hasEnvAdminOverride()) {
    return NextResponse.json(
      {
        configured: false,
        envOverride: false,
        authenticated: false,
        username: null,
      },
      {headers: {'Cache-Control': 'no-store'}},
    );
  }

  try {
    const state = await getAuthState();
    const session = await getValidSession(request);
    return NextResponse.json(
      {
        configured: state.configured,
        envOverride: state.envOverride,
        authenticated: Boolean(session),
        username: session?.username ?? null,
      },
      {headers: {'Cache-Control': 'no-store'}},
    );
  } catch {
    return NextResponse.json(
      {error: 'Failed to check admin status. Verify Supabase schema & keys.'},
      {status: 500, headers: {'Cache-Control': 'no-store'}},
    );
  }
}
