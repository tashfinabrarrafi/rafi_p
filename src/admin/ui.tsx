'use client';

import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  useRef,
  useState,
} from 'react';
import {uploadMediaFile, type UploadResult} from './adminApi';

export function moveArrayItem<T>(list: T[], index: number, delta: -1 | 1): T[] {
  const target = index + delta;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item);
  return copy;
}

export function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function AdminCard({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-white/10 bg-[#0e0c18]/90 p-5 shadow-[0_12px_36px_rgba(0,0,0,0.35)] sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-white">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              {subtitle}
            </p>
          )}
        </div>
        {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
      </div>
      {children}
    </section>
  );
}

export function AdminField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-zinc-300">{label}</span>
      <div className="mt-1.5">{children}</div>
      {hint && <span className="mt-1 block text-[11px] text-zinc-500">{hint}</span>}
    </label>
  );
}

export function AdminInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`min-h-10 w-full rounded-xl border border-white/12 bg-white/[0.03] px-3.5 py-2 text-sm text-white placeholder-zinc-500 transition-colors focus:border-purple-400 focus:bg-white/[0.05] focus:outline-none ${props.className || ''}`}
    />
  );
}

export function AdminTextarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-xl border border-white/12 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 transition-colors focus:border-purple-400 focus:bg-white/[0.05] focus:outline-none ${props.className || ''}`}
    />
  );
}

export function AdminSelect(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`min-h-10 w-full rounded-xl border border-white/12 bg-[#141122] px-3.5 py-2 text-sm text-white transition-colors focus:border-purple-400 focus:outline-none ${props.className || ''}`}
    />
  );
}

export function OrderControls({
  index,
  length,
  onMove,
  onDelete,
}: {
  index: number;
  length: number;
  onMove: (delta: -1 | 1) => void;
  onDelete?: () => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        disabled={index === 0}
        onClick={() => onMove(-1)}
        title="Move up"
        aria-label="Move item up"
        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
      >
        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <button
        type="button"
        disabled={index === length - 1}
        onClick={() => onMove(1)}
        title="Move down"
        aria-label="Move item down"
        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
      >
        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          title="Delete item"
          aria-label="Delete item"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-rose-400/20 bg-rose-500/10 text-rose-300 transition-colors hover:bg-rose-500/20 hover:text-rose-200"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function FileUploadButton({
  token,
  accept,
  label,
  onUploaded,
  onError,
  className = '',
}: {
  token: string;
  accept: string;
  label: string;
  onUploaded: (result: UploadResult) => void;
  onError: (msg: string) => void;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handlePick = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const result = await uploadMediaFile(token, file);
      onUploaded(result);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          void handlePick(e.target.files?.[0]);
        }}
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-purple-300/35 bg-purple-500/15 px-3.5 py-2 text-xs font-semibold text-purple-100 transition-colors hover:border-purple-300/60 hover:bg-purple-500/25 disabled:cursor-wait disabled:opacity-60 ${className}`}
      >
        {uploading ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            <span>Uploading...</span>
          </>
        ) : (
          <>
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{label}</span>
          </>
        )}
      </button>
    </>
  );
}

export function SaveChangesButton({
  saving,
  label = 'Save Changes',
  onClick,
}: {
  saving: boolean;
  label?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={saving}
      onClick={onClick}
      className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#0a0912] transition-all hover:bg-purple-100 disabled:cursor-wait disabled:opacity-70"
    >
      {saving ? (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          <span>Saving...</span>
        </>
      ) : (
        <>
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
