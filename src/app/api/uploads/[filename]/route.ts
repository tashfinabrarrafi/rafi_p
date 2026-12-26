import path from 'node:path';
import {connection, NextResponse} from 'next/server';
import {UPLOAD_RULES} from '@/lib/cmsValidation';
import {
  getStorageBucket,
  getSupabaseAdmin,
  isSupabaseConfigured,
} from '@/lib/supabaseAdmin';

export async function GET(
  _request: Request,
  context: {params: Promise<{filename: string}>},
) {
  await connection();

  const {filename} = await context.params;
  const rawName = String(filename || '');
  if (!rawName || rawName.includes('/') || rawName.includes('\\')) {
    return new NextResponse('Invalid filename', {status: 400});
  }

  const ext = path.extname(rawName).toLowerCase();
  const rule = UPLOAD_RULES[ext];
  if (!rule) {
    return new NextResponse('Unsupported file type', {status: 403});
  }

  if (!isSupabaseConfigured()) {
    return new NextResponse('Not found', {status: 404});
  }

  const supabase = getSupabaseAdmin();
  const {data} = supabase.storage.from(getStorageBucket()).getPublicUrl(rawName);
  return NextResponse.redirect(data.publicUrl, 307);
}
