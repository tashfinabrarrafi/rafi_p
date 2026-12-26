import path from 'node:path';

export interface UploadRule {
  mime: string;
  verify: (buf: Buffer) => boolean;
}

export const UPLOAD_RULES: Record<string, UploadRule> = {
  '.png': {
    mime: 'image/png',
    verify: (buf) =>
      buf.length >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47,
  },
  '.jpg': {
    mime: 'image/jpeg',
    verify: (buf) =>
      buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff,
  },
  '.jpeg': {
    mime: 'image/jpeg',
    verify: (buf) =>
      buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff,
  },
  '.webp': {
    mime: 'image/webp',
    verify: (buf) =>
      buf.length >= 12 &&
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP',
  },
  '.gif': {
    mime: 'image/gif',
    verify: (buf) =>
      buf.length >= 6 &&
      (buf.subarray(0, 6).toString('ascii') === 'GIF87a' ||
        buf.subarray(0, 6).toString('ascii') === 'GIF89a'),
  },
  '.mp4': {
    mime: 'video/mp4',
    verify: (buf) =>
      buf.length >= 12 && buf.subarray(4, 8).toString('ascii') === 'ftyp',
  },
  '.mov': {
    mime: 'video/quicktime',
    verify: (buf) =>
      buf.length >= 12 && buf.subarray(4, 8).toString('ascii') === 'ftyp',
  },
  '.webm': {
    mime: 'video/webm',
    verify: (buf) =>
      buf.length >= 4 &&
      buf[0] === 0x1a &&
      buf[1] === 0x45 &&
      buf[2] === 0xdf &&
      buf[3] === 0xa3,
  },
  '.pdf': {
    mime: 'application/pdf',
    verify: (buf) =>
      buf.length >= 4 && buf.subarray(0, 4).toString('ascii') === '%PDF',
  },
  '.txt': {
    mime: 'text/plain; charset=utf-8',
    verify: (buf) => buf.length > 0 && !buf.includes(0x00),
  },
  '.doc': {
    mime: 'application/msword',
    verify: (buf) => buf.length >= 4,
  },
  '.docx': {
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    verify: (buf) =>
      buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b,
  },
};

export function isSafeUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return true;
  if (trimmed.startsWith('mailto:') || trimmed.startsWith('tel:')) return true;
  return false;
}

export function sanitizeCmsObject(value: unknown, keyName = ''): unknown {
  if (typeof value === 'string') {
    const lowerKey = keyName.toLowerCase();
    const isUrlField =
      lowerKey === 'url' ||
      lowerKey === 'image' ||
      lowerKey === 'video' ||
      lowerKey === 'poster' ||
      lowerKey === 'imageurl' ||
      lowerKey === 'customimageurl' ||
      lowerKey === 'formalportraiturl' ||
      lowerKey === 'casualportraiturl';
    if (isUrlField && !isSafeUrl(value)) {
      return '';
    }
    return value.slice(0, 10000);
  }
  if (Array.isArray(value)) {
    return value.slice(0, 500).map((item) => sanitizeCmsObject(item, keyName));
  }
  if (value && typeof value === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      clean[k] = sanitizeCmsObject(v, k);
    }
    return clean;
  }
  return value;
}

export function sanitizeDisplayFileName(raw: string): string {
  const base = path.basename(raw || 'file').replace(/[^\w.\- ]+/g, '_').trim();
  return base.slice(0, 120) || 'file';
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = request.headers.get('x-real-ip');
  if (realIp && realIp.trim()) {
    return realIp.trim();
  }
  return 'unknown';
}
