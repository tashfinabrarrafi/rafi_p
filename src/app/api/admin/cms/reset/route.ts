import {NextResponse} from 'next/server';
import {getValidSession} from '@/lib/adminAuth';
import {getSupabaseAdmin, isSupabaseConfigured} from '@/lib/supabaseAdmin';

export async function POST(request: Request) {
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

  const supabase = getSupabaseAdmin();
  const {error} = await supabase.from('cms_content').delete().eq('id', 'site');

  if (error) {
    return NextResponse.json(
      {error: 'Could not reset CMS content in Supabase.'},
      {status: 500},
    );
  }

  return NextResponse.json({ok: true});
}
