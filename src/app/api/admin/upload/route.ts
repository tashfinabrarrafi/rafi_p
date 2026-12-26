import crypto from 'node:crypto';
import path from 'node:path';
import {NextResponse} from 'next/server';
import {getValidSession} from '@/lib/adminAuth';
import {sanitizeDisplayFileName, UPLOAD_RULES} from '@/lib/cmsValidation';
import {
  getStorageBucket,
  getSupabaseAdmin,
  isSupabaseConfigured,
} from '@/lib/supabaseAdmin';

const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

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

  const rawBuf = await request.arrayBuffer();
  const buf = Buffer.from(rawBuf);
  if (buf.length === 0) {
    return NextResponse.json({error: 'No file data received.'}, {status: 400});
  }
  if (buf.length > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      {error: 'File exceeds the 50MB upload limit.'},
      {status: 413},
    );
  }

  const headerName = String(request.headers.get('x-file-name') || '');
  const decodedName = (() => {
    try {
      return decodeURIComponent(headerName);
    } catch {
      return headerName;
    }
  })();

  const safeOriginalName = sanitizeDisplayFileName(decodedName);
  const ext = path.extname(safeOriginalName).toLowerCase();
  const rule = UPLOAD_RULES[ext];
  if (!rule) {
    return NextResponse.json(
      {
        error:
          'Unsupported file type. Allowed: PNG, JPG, WEBP, GIF, MP4, WEBM, MOV, PDF, DOC, DOCX, TXT.',
      },
      {status: 400},
    );
  }
  if (!rule.verify(buf)) {
    return NextResponse.json(
      {error: 'File content does not match its file extension.'},
      {status: 400},
    );
  }

  const savedName = `${Date.now()}-${crypto.randomUUID()}${ext}`;
  const bucket = getStorageBucket();
  const supabase = getSupabaseAdmin();

  let {error: uploadError} = await supabase.storage
    .from(bucket)
    .upload(savedName, buf, {
      contentType: rule.mime.split(';')[0].trim(),
      upsert: false,
    });

  if (uploadError && /not found/i.test(uploadError.message)) {
    await supabase.storage.createBucket(bucket, {public: true});
    const retry = await supabase.storage
      .from(bucket)
      .upload(savedName, buf, {
        contentType: rule.mime.split(';')[0].trim(),
        upsert: false,
      });
    uploadError = retry.error;
  }

  if (uploadError) {
    return NextResponse.json(
      {error: `Storage upload failed: ${uploadError.message}`},
      {status: 500},
    );
  }

  const {data: publicUrlData} = supabase.storage
    .from(bucket)
    .getPublicUrl(savedName);

  return NextResponse.json(
    {
      url: publicUrlData.publicUrl,
      fileName: safeOriginalName,
      size: buf.length,
      mime: rule.mime,
    },
    {status: 201},
  );
}
