import {connection, NextResponse} from 'next/server';
import {getValidSession} from '@/lib/adminAuth';
import {countUnreadInquiries, listInquiries} from '@/lib/inquiriesRepo';
import {isSupabaseConfigured} from '@/lib/supabaseAdmin';

export async function GET(request: Request) {
  await connection();

  const session = await getValidSession(request);
  if (!session) {
    return NextResponse.json(
      {error: 'Unauthorized. Please sign in.'},
      {status: 401},
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {items: [], unreadCount: 0},
      {headers: {'Cache-Control': 'no-store'}},
    );
  }

  try {
    const [items, unreadCount] = await Promise.all([
      listInquiries(),
      countUnreadInquiries(),
    ]);
    return NextResponse.json(
      {items, unreadCount},
      {headers: {'Cache-Control': 'no-store'}},
    );
  } catch {
    return NextResponse.json(
      {error: 'Could not load inquiries from Supabase.'},
      {status: 500},
    );
  }
}
