import {NextResponse} from 'next/server';
import {getValidSession} from '@/lib/adminAuth';
import {countUnreadInquiries, mapInquiryRow} from '@/lib/inquiriesRepo';
import {getSupabaseAdmin, isSupabaseConfigured} from '@/lib/supabaseAdmin';

export async function PATCH(
  request: Request,
  context: {params: Promise<{id: string}>},
) {
  const session = await getValidSession(request);
  if (!session) {
    return NextResponse.json(
      {error: 'Unauthorized. Please sign in.'},
      {status: 401},
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {error: 'Supabase is not configured.'},
      {status: 503},
    );
  }

  const {id: rawId} = await context.params;
  const id = String(rawId || '').trim();
  if (!id) {
    return NextResponse.json({error: 'Missing inquiry id.'}, {status: 400});
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({error: 'Invalid request body.'}, {status: 400});
  }

  const patch: Record<string, boolean> = {};
  if (typeof body?.read === 'boolean') patch.read = body.read;
  if (typeof body?.archived === 'boolean') patch.archived = body.archived;

  const supabase = getSupabaseAdmin();
  const {data: current, error: fetchError} = await supabase
    .from('inquiries')
    .select('id, source, name, contact, subject, message, read, archived, created_at')
    .eq('id', id)
    .maybeSingle();

  if (fetchError) {
    return NextResponse.json(
      {error: 'Could not look up message.'},
      {status: 500},
    );
  }
  if (!current) {
    return NextResponse.json({error: 'Message not found.'}, {status: 404});
  }

  let updatedRow = current;
  if (Object.keys(patch).length > 0) {
    const {data: updated, error: updateError} = await supabase
      .from('inquiries')
      .update(patch)
      .eq('id', id)
      .select('id, source, name, contact, subject, message, read, archived, created_at')
      .single();

    if (updateError || !updated) {
      return NextResponse.json(
        {error: 'Could not update message.'},
        {status: 500},
      );
    }
    updatedRow = updated;
  }

  const unreadCount = await countUnreadInquiries();
  return NextResponse.json({
    item: mapInquiryRow(updatedRow),
    unreadCount,
  });
}

export async function DELETE(
  request: Request,
  context: {params: Promise<{id: string}>},
) {
  const session = await getValidSession(request);
  if (!session) {
    return NextResponse.json(
      {error: 'Unauthorized. Please sign in.'},
      {status: 401},
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {error: 'Supabase is not configured.'},
      {status: 503},
    );
  }

  const {id: rawId} = await context.params;
  const id = String(rawId || '').trim();
  if (!id) {
    return NextResponse.json({error: 'Missing inquiry id.'}, {status: 400});
  }

  const supabase = getSupabaseAdmin();
  const {data: deleted, error} = await supabase
    .from('inquiries')
    .delete()
    .eq('id', id)
    .select('id');

  if (error) {
    return NextResponse.json(
      {error: 'Could not delete message.'},
      {status: 500},
    );
  }
  if (!deleted || deleted.length === 0) {
    return NextResponse.json({error: 'Message not found.'}, {status: 404});
  }

  const unreadCount = await countUnreadInquiries();
  return NextResponse.json({ok: true, unreadCount});
}
