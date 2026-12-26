import {connection, NextResponse} from 'next/server';
import {getSupabaseAdmin, isSupabaseConfigured} from '@/lib/supabaseAdmin';

export async function GET() {
  await connection();

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {data: null},
      {headers: {'Cache-Control': 'no-store'}},
    );
  }

  try {
    const supabase = getSupabaseAdmin();
    const {data, error} = await supabase
      .from('cms_content')
      .select('data')
      .eq('id', 'site')
      .maybeSingle<{data: Record<string, unknown>}>();

    if (error) {
      return NextResponse.json(
        {data: null},
        {headers: {'Cache-Control': 'no-store'}},
      );
    }

    return NextResponse.json(
      {data: data?.data ?? null},
      {headers: {'Cache-Control': 'no-store'}},
    );
  } catch {
    return NextResponse.json(
      {data: null},
      {headers: {'Cache-Control': 'no-store'}},
    );
  }
}
