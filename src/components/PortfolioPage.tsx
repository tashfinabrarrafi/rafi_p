'use client';

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Play,
  X,
} from 'lucide-react';
import {motion, useReducedMotion} from 'motion/react';
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {useCms} from '../context/CmsContext';
import type {ShowcaseCardItem} from '../data/cmsTypes';
import {
  type PortfolioCategoryId,
  type PortfolioProject,
} from '../data/portfolioData';



function BrandMarkIcon({className = 'h-6 w-6'}: {className?: string}) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        d="M15.2 14.5C12.5 9.6 8.2 7.2 5.4 8.8c-2.3 1.3-1.4 4.8 1.5 6.8 2.4 1.6 5.4 1.2 8.3-1.1z"
        fill="currentColor"
      />
      <path
        d="M16.8 14.5C19.5 9.6 23.8 7.2 26.6 8.8c2.3 1.3 1.4 4.8-1.5 6.8-2.4 1.6-5.4 1.2-8.3-1.1z"
        fill="currentColor"
      />
      <path
        d="M15.2 17.5c-2.7 4.9-7 7.3-9.8 5.7-2.3-1.3-1.4-4.8 1.5-6.8 2.4-1.6 5.4-1.2 8.3 1.1z"
        fill="currentColor"
      />
      <path
        d="M16.8 17.5c2.7 4.9 7 7.3 9.8 5.7 2.3-1.3 1.4-4.8-1.5-6.8-2.4-1.6-5.4-1.2-8.3 1.1z"
        fill="currentColor"
      />
    </svg>
  );
}

function getVariantAspectClass(
  variant: PortfolioProject['visualVariant'],
): string {
  switch (variant) {
    case 'logo-showcase':
    case 'monogram-grid':
      return 'aspect-square';
    case 'banner-suite':
      return 'aspect-[16/9]';
    case 'commercial-timeline':
    case 'design-system':
      return 'aspect-[16/10]';
    case 'poster-grid':
    case 'reels-cut':
    case 'mobile-app':
      return 'aspect-[4/5]';
    default:
      return 'aspect-auto';
  }
}

function ProjectVisual({
  project,
  expanded = false,
}: {
  project: PortfolioProject;
  expanded?: boolean;
}) {
  const mediaSrc = project.video ?? project.image ?? '';
  const [ratioState, setRatioState] = useState<{src: string; ratio: number} | null>(null);
  const [errorSrc, setErrorSrc] = useState<string | null>(null);
  const mediaRatio = ratioState?.src === mediaSrc ? ratioState.ratio : null;
  const mediaError = errorSrc === mediaSrc;
  const imgRef = useRef<HTMLImageElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isLogoMedia =
    Boolean(project.isLogo) || project.subCategory === 'Logo Design';

  const applySafeRatio = useCallback(
    (width: number, height: number) => {
      if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
        return;
      }
      const ratio = width / height;
      if (Number.isFinite(ratio) && ratio > 0) {
        setRatioState((prev) =>
          prev && prev.src === mediaSrc && prev.ratio === ratio
            ? prev
            : {src: mediaSrc, ratio},
        );
      }
    },
    [mediaSrc],
  );

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      if (project.video && videoRef.current) {
        const v = videoRef.current;
        if (v.readyState >= 1) {
          applySafeRatio(v.videoWidth, v.videoHeight);
        }
      } else if (project.image && imgRef.current) {
        const img = imgRef.current;
        if (img.complete && img.naturalWidth > 0) {
          applySafeRatio(img.naturalWidth, img.naturalHeight);
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, [mediaSrc, project.image, project.video, applySafeRatio]);

  if (project.video) {
    if (mediaError) {
      return (
        <div
          className={`relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br ${project.accentGradient} p-4 text-xs text-zinc-400`}
        >
          <span>Video preview unavailable</span>
        </div>
      );
    }

    return (
      <div
        style={{aspectRatio: mediaRatio ? String(mediaRatio) : '16 / 9'}}
        className={`relative w-full overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br ${project.accentGradient} ${
          expanded ? 'mx-auto max-h-[65dvh] max-w-full' : ''
        }`}
      >
        <video
          ref={videoRef}
          src={project.video}
          poster={project.poster}
          controls
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => {
            applySafeRatio(
              e.currentTarget.videoWidth,
              e.currentTarget.videoHeight,
            );
          }}
          onError={() => setErrorSrc(mediaSrc)}
          className={`block w-full ${
            expanded ? 'h-full max-h-[65dvh] object-contain' : 'h-auto object-contain'
          }`}
        />
      </div>
    );
  }

  if (project.image) {
    if (mediaError) {
      return (
        <div
          className={`relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br ${project.accentGradient} p-4 text-xs text-zinc-400`}
        >
          <span>Image preview unavailable</span>
        </div>
      );
    }

    return (
      <div
        style={
          !isLogoMedia
            ? {aspectRatio: mediaRatio ? String(mediaRatio) : '4 / 3'}
            : undefined
        }
        className={`relative w-full overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br ${project.accentGradient} ${
          isLogoMedia ? 'flex aspect-square items-center justify-center p-4 sm:p-6' : ''
        } ${expanded ? 'mx-auto max-h-[65dvh]' : ''}`}
      >
        <img
          ref={imgRef}
          src={project.image}
          alt={project.imageAlt ?? project.title}
          loading={expanded ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={(e) => {
            applySafeRatio(
              e.currentTarget.naturalWidth,
              e.currentTarget.naturalHeight,
            );
          }}
          onError={() => setErrorSrc(mediaSrc)}
          className={`block transition-transform duration-300 group-hover:scale-[1.03] ${
            isLogoMedia
              ? 'h-full w-full object-contain'
              : expanded
                ? 'mx-auto h-auto max-h-[65dvh] w-full object-contain'
                : 'h-auto w-full object-contain'
          }`}
        />
        {!isLogoMedia && (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07060c]/45 via-transparent to-transparent" />
        )}
      </div>
    );
  }

  const isVectorLogoVariant =
    isLogoMedia ||
    project.visualVariant === 'logo-showcase' ||
    project.visualVariant === 'monogram-grid';

  return (
    <div
      className={`relative flex w-full flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br ${project.accentGradient} ${
        getVariantAspectClass(project.visualVariant)
      } ${
        isVectorLogoVariant
          ? expanded
            ? 'mx-auto max-h-[65dvh] max-w-md p-6 sm:p-8'
            : 'p-4 sm:p-5'
          : expanded
            ? 'mx-auto max-h-[65dvh] p-4 sm:p-6'
            : 'p-4'
      }`}
    >
      {project.visualVariant === 'logo-showcase' && (
        <div className="grid h-full grid-cols-2 grid-rows-2 gap-2.5">
          <div className="flex items-center justify-center rounded-lg border border-white/15 bg-[#120e1e]/90 p-2 text-white">
            <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
              <polygon
                points="20,4 34,12 34,28 20,36 6,28 6,12"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
              <circle cx="20" cy="20" r="5" fill="currentColor" />
            </svg>
          </div>
          <div className="flex items-center justify-center rounded-lg bg-[#F5F2EB] p-2 text-[#14101d]">
            <BrandMarkIcon className="h-8 w-8" />
          </div>
          <div className="flex items-center justify-center rounded-lg bg-gradient-to-br from-purple-500/80 to-indigo-600/80 p-2 text-white">
            <svg viewBox="0 0 40 40" className="h-8 w-8" aria-hidden="true">
              <path
                d="M10 29L20 9l10 20h-5l-5-10-5 10h-5z"
                fill="currentColor"
              />
            </svg>
          </div>
          <div className="flex items-center justify-center rounded-lg border border-white/15 bg-[#161224]/90 p-2 text-purple-200">
            <svg viewBox="0 0 40 40" className="h-8 w-8" aria-hidden="true">
              <rect
                x="8"
                y="8"
                width="24"
                height="24"
                rx="6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M14 26L26 14M14 14h6v6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      )}

      {project.visualVariant === 'poster-grid' && (
        <div className="grid h-full grid-cols-3 gap-2.5">
          <div className="flex flex-col justify-between rounded-lg border border-white/20 bg-gradient-to-b from-violet-500/45 to-[#120a24]/80 p-2.5">
            <span className="h-6 w-6 rounded-full border border-white/30 bg-white/15" />
            <div className="space-y-1">
              <div className="h-2 w-4/5 rounded bg-white/85" />
              <div className="h-1.5 w-3/5 rounded bg-purple-200/60" />
            </div>
          </div>
          <div className="flex flex-col justify-between rounded-lg border border-white/20 bg-gradient-to-b from-amber-400/40 via-rose-500/35 to-[#160d24]/85 p-2.5">
            <span className="h-7 w-7 rotate-12 rounded-md border border-white/30 bg-white/10" />
            <div className="space-y-1">
              <div className="h-2 w-full rounded bg-white/85" />
              <div className="h-1.5 w-2/3 rounded bg-amber-200/70" />
            </div>
          </div>
          <div className="flex flex-col justify-between rounded-lg border border-white/20 bg-gradient-to-b from-cyan-400/40 to-[#0e1526]/85 p-2.5">
            <span className="mx-auto h-8 w-8 rounded-full bg-cyan-300/35 blur-[1px]" />
            <div className="space-y-1">
              <div className="h-2 w-3/4 rounded bg-white/85" />
              <div className="h-1.5 w-1/2 rounded bg-cyan-200/70" />
            </div>
          </div>
        </div>
      )}

      {project.visualVariant === 'banner-suite' && (
        <div className="flex h-full flex-col justify-between gap-2.5">
          <div className="flex flex-1 items-center justify-between rounded-lg border border-white/20 bg-[#120d22]/75 p-3">
            <div className="space-y-1.5">
              <div className="h-2 w-12 rounded bg-amber-300/80" />
              <div className="h-3 w-28 rounded bg-white/90" />
              <div className="h-1.5 w-20 rounded bg-white/40" />
            </div>
            <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-amber-400/70 to-rose-500/70" />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="h-12 rounded-lg border border-white/15 bg-white/[0.06] p-2">
              <div className="h-1.5 w-10 rounded bg-white/60" />
              <div className="mt-1.5 h-1.5 w-14 rounded bg-white/30" />
            </div>
            <div className="h-12 rounded-lg border border-white/15 bg-white/[0.06] p-2">
              <div className="h-1.5 w-12 rounded bg-purple-300/70" />
              <div className="mt-1.5 h-1.5 w-10 rounded bg-white/30" />
            </div>
          </div>
        </div>
      )}

      {project.visualVariant === 'reels-cut' && (
        <div className="grid h-full grid-cols-3 items-center gap-2.5">
          {[0, 1, 2].map((frame) => (
            <div
              key={frame}
              className="relative flex h-full flex-col justify-between rounded-lg border border-white/20 bg-[#110d20]/80 p-2"
            >
              <div className="flex justify-end">
                <span className="h-1.5 w-6 rounded bg-white/30" />
              </div>
              <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-white/10">
                <Play className="ml-0.5 h-3 w-3 fill-white text-white" />
              </div>
              <div className="space-y-1">
                <div className="mx-auto h-1.5 w-4/5 rounded bg-purple-300/80" />
                <div className="mx-auto h-1 w-3/5 rounded bg-white/40" />
              </div>
            </div>
          ))}
        </div>
      )}

      {project.visualVariant === 'commercial-timeline' && (
        <div className="flex h-full flex-col justify-between rounded-lg border border-white/15 bg-[#0e121e]/85 p-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <div className="flex gap-1">
              <span className="h-2 w-2 rounded-full bg-rose-400/80" />
              <span className="h-2 w-2 rounded-full bg-amber-300/80" />
              <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
            </div>
            <span className="font-mono text-[10px] text-zinc-300 tabular-nums">
              00:00:45:00
            </span>
          </div>
          <div className="my-2 grid flex-1 grid-cols-3 gap-2">
            <div className="rounded bg-gradient-to-br from-teal-500/40 to-slate-900" />
            <div className="flex items-center justify-center rounded border border-white/20 bg-gradient-to-br from-cyan-500/40 to-indigo-950">
              <Play className="h-4 w-4 fill-white text-white" />
            </div>
            <div className="rounded bg-gradient-to-br from-sky-500/40 to-slate-900" />
          </div>
          <div className="space-y-1.5">
            <div className="flex gap-1">
              <div className="h-2.5 w-1/3 rounded-sm bg-cyan-400/60" />
              <div className="h-2.5 w-2/5 rounded-sm bg-purple-400/65" />
              <div className="h-2.5 w-1/4 rounded-sm bg-sky-400/60" />
            </div>
            <div className="flex gap-1">
              <div className="h-2 w-1/2 rounded-sm bg-emerald-400/55" />
              <div className="h-2 w-1/2 rounded-sm bg-teal-400/50" />
            </div>
          </div>
        </div>
      )}

      {project.visualVariant === 'mobile-app' && (
        <div className="grid h-full grid-cols-3 items-end gap-2.5">
          <div className="h-4/5 rounded-lg border border-white/15 bg-[#121024]/85 p-2">
            <div className="h-1.5 w-8 rounded bg-white/30" />
            <div className="mt-2 h-10 rounded-md bg-gradient-to-br from-sky-500/45 to-indigo-600/35" />
            <div className="mt-2 space-y-1">
              <div className="h-1.5 w-full rounded bg-white/30" />
              <div className="h-1.5 w-2/3 rounded bg-white/15" />
            </div>
          </div>
          <div className="h-full rounded-lg border border-purple-300/35 bg-[#15122b]/90 p-2.5">
            <div className="h-1.5 w-10 rounded bg-purple-300/65" />
            <div className="mt-2.5 h-12 rounded-md bg-gradient-to-r from-indigo-500/50 to-purple-500/45" />
            <div className="mt-2.5 space-y-1.5">
              <div className="h-2 w-full rounded bg-white/25" />
              <div className="h-2 w-4/5 rounded bg-white/20" />
              <div className="mt-2 h-4 w-full rounded bg-white/85" />
            </div>
          </div>
          <div className="h-4/5 rounded-lg border border-white/15 bg-[#121024]/85 p-2">
            <div className="h-1.5 w-7 rounded bg-white/30" />
            <div className="mt-2 space-y-1.5">
              <div className="h-4 rounded bg-white/10" />
              <div className="h-4 rounded bg-indigo-500/35" />
              <div className="h-4 rounded bg-white/10" />
            </div>
          </div>
        </div>
      )}

      {project.visualVariant === 'design-system' && (
        <div className="grid h-full grid-cols-12 gap-2.5">
          <div className="col-span-5 flex flex-col justify-between rounded-lg border border-white/15 bg-[#141026]/85 p-2.5">
            <div className="grid grid-cols-3 gap-1.5">
              <span className="h-5 rounded bg-purple-400/80" />
              <span className="h-5 rounded bg-fuchsia-400/70" />
              <span className="h-5 rounded bg-white/85" />
            </div>
            <div className="space-y-1.5">
              <div className="h-2.5 w-4/5 rounded bg-white/80" />
              <div className="h-1.5 w-full rounded bg-white/30" />
              <div className="h-1.5 w-2/3 rounded bg-white/20" />
            </div>
          </div>
          <div className="col-span-7 flex flex-col justify-between rounded-lg border border-white/15 bg-[#141026]/85 p-2.5">
            <div className="flex items-center justify-between">
              <div className="h-2 w-14 rounded bg-purple-300/65" />
              <div className="h-4 w-12 rounded bg-white/85" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="h-14 rounded-md border border-white/15 bg-white/[0.04]" />
              <div className="h-14 rounded-md border border-white/15 bg-white/[0.04]" />
            </div>
          </div>
        </div>
      )}

      {project.visualVariant === 'monogram-grid' && (
        <div className="grid h-full grid-cols-12 gap-2.5">
          <div className="col-span-5 flex flex-col gap-2">
            <div className="flex flex-1 items-center justify-center rounded-lg border border-white/15 bg-[#17111b]/80 text-amber-200">
              <BrandMarkIcon className="h-7 w-7" />
            </div>
            <div className="flex flex-1 items-center justify-center rounded-lg bg-[#F4EFE6]/90 text-[#1E1418]">
              <BrandMarkIcon className="h-7 w-7" />
            </div>
          </div>
          <div className="col-span-7 flex flex-col justify-between rounded-lg border border-white/15 bg-[#19131d]/85 p-3">
            <div className="flex gap-1.5">
              <span className="h-3 w-3 rounded-full bg-amber-400" />
              <span className="h-3 w-3 rounded-full bg-rose-400" />
              <span className="h-3 w-3 rounded-full bg-[#F4EFE6]" />
            </div>
            <div className="space-y-1.5">
              <div className="h-2.5 w-3/4 rounded bg-white/85" />
              <div className="h-1.5 w-full rounded bg-white/30" />
              <div className="h-1.5 w-4/5 rounded bg-white/20" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CategoryPreviewCardVisual({categoryId}: {categoryId: PortfolioCategoryId}) {
  if (categoryId === 'graphic-design') {
    return (
      <div className="mt-6 grid grid-cols-3 gap-2 rounded-xl border border-white/15 bg-white/[0.02] p-2.5 sm:gap-2.5 sm:p-3">
        <div className="relative flex h-28 flex-col justify-end overflow-hidden rounded-lg bg-gradient-to-b from-violet-600/45 via-fuchsia-700/40 to-[#140B24]/55 p-2 sm:p-2.5">
          <div className="absolute -top-3 -right-3 h-12 w-12 rounded-full bg-cyan-300/35 blur-md" />
          <div className="absolute top-3 left-3 h-8 w-8 rounded-full border border-white/30 bg-white/10" />
          <span className="relative font-display text-[10px] leading-tight font-bold tracking-wide text-white sm:text-[11px]">
            Social Media Creatives
          </span>
        </div>
        <div className="relative flex h-28 flex-col justify-end overflow-hidden rounded-lg bg-gradient-to-b from-sky-500/45 via-rose-500/40 to-[#160F29]/55 p-2 sm:p-2.5">
          <div className="absolute top-3 right-3 h-10 w-10 rounded-full bg-amber-300/45 blur-sm" />
          <div className="absolute top-6 left-2.5 h-10 w-10 rotate-12 rounded-lg border border-white/25 bg-white/10" />
          <span className="relative font-display text-[10px] leading-tight font-bold tracking-wide text-white sm:text-[11px]">
            Banners
          </span>
        </div>
        <div className="relative flex h-28 flex-col justify-end overflow-hidden rounded-lg bg-gradient-to-b from-amber-400/45 via-emerald-600/40 to-[#0D1A22]/55 p-2 sm:p-2.5">
          <div className="absolute top-2 left-1/2 h-11 w-11 -translate-x-1/2 rounded-full bg-yellow-200/35 blur-md" />
          <span className="relative font-display text-[10px] leading-tight font-bold tracking-wide text-white sm:text-[11px]">
            Brochure
          </span>
        </div>
      </div>
    );
  }

  if (categoryId === 'video-editing') {
    return (
      <div className="mt-6 overflow-hidden rounded-xl border border-white/15 bg-white/[0.02] p-3">
        <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-400/80" />
            <span className="h-2 w-2 rounded-full bg-amber-300/80" />
            <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
          </div>
          <span className="text-[10px] tracking-wide text-zinc-300 tabular-nums">
            00:01:24:18
          </span>
        </div>
        <div className="relative grid grid-cols-3 gap-2">
          <div className="h-16 rounded-md bg-gradient-to-br from-amber-500/35 via-orange-900/35 to-slate-900/40 p-1.5">
            <div className="h-full w-full rounded-sm border border-white/15 bg-gradient-to-t from-black/35 to-transparent" />
          </div>
          <div className="h-16 rounded-md bg-gradient-to-br from-purple-600/40 via-fuchsia-700/30 to-indigo-950/40 p-1.5">
            <div className="h-full w-full rounded-sm border border-white/20 bg-gradient-to-tr from-black/30 via-transparent to-white/10" />
          </div>
          <div className="h-16 rounded-md bg-gradient-to-br from-sky-400/30 via-indigo-900/35 to-slate-950/40 p-1.5">
            <div className="h-full w-full rounded-sm border border-white/15 bg-gradient-to-t from-black/35 to-transparent" />
          </div>
          <div className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/65 text-white backdrop-blur-sm">
            <Play className="ml-0.5 h-3.5 w-3.5 fill-white" />
          </div>
        </div>
        <div className="relative mt-3 space-y-1.5">
          <div className="flex gap-1">
            <div className="h-2.5 w-1/4 rounded-sm bg-sky-500/60" />
            <div className="h-2.5 w-2/5 rounded-sm bg-purple-500/65" />
            <div className="h-2.5 w-1/3 rounded-sm bg-indigo-500/60" />
          </div>
          <div className="flex gap-1">
            <div className="h-2 w-1/3 rounded-sm bg-emerald-500/55" />
            <div className="h-2 w-1/4 rounded-sm bg-teal-400/55" />
            <div className="h-2 w-2/5 rounded-sm bg-emerald-600/55" />
          </div>
        </div>
      </div>
    );
  }

  if (categoryId === 'ui-ux') {
    return (
      <div className="mt-6 overflow-hidden rounded-xl border border-white/15 bg-white/[0.02] p-3.5">
        <div className="grid grid-cols-12 items-end gap-2.5">
          <div className="col-span-3 rounded-lg border border-white/15 bg-[#120f21]/45 p-2">
            <div className="h-1.5 w-6 rounded-full bg-white/25" />
            <div className="mt-2 h-10 rounded-md bg-gradient-to-br from-violet-500/40 to-fuchsia-600/25" />
            <div className="mt-2 space-y-1">
              <div className="h-1.5 w-full rounded bg-white/25" />
              <div className="h-1.5 w-4/5 rounded bg-white/15" />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1">
              <div className="h-4 rounded bg-white/[0.08]" />
              <div className="h-4 rounded bg-white/[0.08]" />
            </div>
          </div>
          <div className="col-span-6 rounded-lg border border-purple-400/30 bg-[#131024]/50 p-2.5 shadow-[0_8px_30px_rgba(88,28,135,0.22)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-white/35" />
                <span className="h-1.5 w-8 rounded bg-white/30" />
              </div>
              <div className="h-2 w-6 rounded bg-purple-400/45" />
            </div>
            <div className="mt-2.5 grid grid-cols-5 gap-2">
              <div className="col-span-3 space-y-1.5">
                <div className="h-2 w-4/5 rounded bg-white/80" />
                <div className="h-2 w-3/5 rounded bg-purple-300/65" />
                <div className="h-1.5 w-full rounded bg-white/20" />
                <div className="h-1.5 w-5/6 rounded bg-white/20" />
                <div className="mt-2 h-3.5 w-12 rounded bg-white/85" />
              </div>
              <div className="col-span-2 rounded-md bg-gradient-to-br from-purple-500/50 via-fuchsia-500/35 to-indigo-600/40 p-1.5">
                <div className="h-full w-full rounded border border-white/20 bg-black/20" />
              </div>
            </div>
          </div>
          <div className="col-span-3 rounded-lg border border-white/15 bg-[#120f21]/45 p-2">
            <div className="h-1.5 w-7 rounded bg-purple-300/45" />
            <div className="mt-2 space-y-1.5">
              <div className="h-3.5 rounded bg-white/10" />
              <div className="h-3.5 rounded bg-purple-500/30" />
              <div className="h-3.5 rounded bg-white/10" />
            </div>
            <div className="mt-2 h-6 rounded-md bg-gradient-to-r from-indigo-500/35 to-purple-500/35" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-6 grid grid-cols-12 gap-2.5 rounded-xl border border-white/15 bg-white/[0.02] p-3">
      <div className="col-span-4 flex flex-col gap-2">
        <div className="flex h-16 items-center justify-center rounded-lg border border-white/15 bg-[#161529]/50 text-white">
          <BrandMarkIcon className="h-7 w-7" />
        </div>
        <div className="flex h-16 items-center justify-center rounded-lg bg-[#F4F3F8]/80 text-[#141224]">
          <BrandMarkIcon className="h-7 w-7" />
        </div>
      </div>
      <div className="col-span-4 flex items-end justify-center gap-1.5 rounded-lg bg-[#EAE6DF]/80 px-2 pt-3 pb-2.5 text-[#2B2118]">
        <div className="flex h-20 w-10 flex-col items-center justify-center rounded-sm bg-[#C9A882] shadow-sm">
          <BrandMarkIcon className="h-4 w-4 text-[#2B2118]" />
        </div>
        <div className="flex h-14 w-7 flex-col items-center justify-center rounded-t-sm rounded-b-md bg-white shadow-sm ring-1 ring-black/10">
          <BrandMarkIcon className="h-3 w-3 text-[#141224]" />
        </div>
      </div>
      <div className="col-span-4 flex flex-col gap-2">
        <div className="flex h-16 flex-col justify-between rounded-lg border border-white/15 bg-[#151428]/50 p-2.5">
          <div className="h-1.5 w-8 rounded bg-purple-400/75" />
          <div className="space-y-1">
            <div className="h-1.5 w-full rounded bg-white/35" />
            <div className="h-1.5 w-2/3 rounded bg-white/20" />
          </div>
        </div>
        <div className="flex h-16 flex-col justify-between rounded-lg bg-[#F4F3F8]/80 p-2.5">
          <div className="flex gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-[#141224]" />
            <span className="h-2.5 w-2.5 rounded-full bg-purple-500" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
          </div>
          <div className="space-y-1">
            <div className="h-1.5 w-full rounded bg-slate-800/45" />
            <div className="h-1.5 w-3/4 rounded bg-slate-800/25" />
          </div>
        </div>
      </div>
    </div>
  );
}

interface PortfolioPageProps {
  selectedCategory: PortfolioCategoryId | null;
  onSelectCategory: (categoryId: PortfolioCategoryId | null) => void;
  onNavigateContact: () => void;
}

export default function PortfolioPage({
  selectedCategory,
  onSelectCategory,
  onNavigateContact,
}: PortfolioPageProps) {
  const [activeProjectState, setActiveProjectState] = useState<{
    category: PortfolioCategoryId | null;
    project: PortfolioProject;
  } | null>(null);
  const activeProject =
    activeProjectState?.category === selectedCategory
      ? activeProjectState.project
      : null;
  const setActiveProject = useCallback(
    (project: PortfolioProject | null) => {
      setActiveProjectState(
        project ? {category: selectedCategory, project} : null,
      );
    },
    [selectedCategory],
  );
  const [virtualIndex, setVirtualIndex] = useState(0);
  const [lightboxCard, setLightboxCard] = useState<ShowcaseCardItem | null>(
    null,
  );
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const wheelAccumRef = useRef(0);
  const wheelLockUntilRef = useRef(0);
  const pointerStartRef = useRef<{x: number; y: number} | null>(null);
  const didDragRef = useRef(false);

  const {cms} = useCms();
  const showcaseCards = cms.portfolio.showcaseCards;
  const portfolioCategories = cms.portfolio.categories;
  const totalShowcase = showcaseCards.length || 1;
  const activeShowcaseIndex =
    ((virtualIndex % totalShowcase) + totalShowcase) % totalShowcase;

  const stepCarousel = useCallback((direction: -1 | 1) => {
    setVirtualIndex((prev) => prev + direction);
  }, []);

  const currentCategory =
    portfolioCategories.find((cat) => cat.id === selectedCategory) ?? null;

  const groupedSections = currentCategory
    ? currentCategory.subCategories
        .map((heading) => ({
          heading,
          projects: currentCategory.projects.filter(
            (project) => project.subCategory === heading,
          ),
        }))
        .filter((section) => section.projects.length > 0)
    : [];

  const orderedProjects = groupedSections.flatMap((section) => section.projects);

  useEffect(() => {
    if (!activeProject && !lightboxCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveProject(null);
        setLightboxCard(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeProject, lightboxCard]);

  // Smooth horizontal wheel/trackpad scrolling on the 5-card carousel stage
  useEffect(() => {
    if (currentCategory) return;
    const el = stageRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      const horizontalDelta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY)
          ? e.deltaX
          : e.shiftKey
            ? e.deltaY
            : 0;

      if (Math.abs(horizontalDelta) < 2) return;

      e.preventDefault();
      const now = performance.now();
      if (now < wheelLockUntilRef.current) return;

      wheelAccumRef.current += horizontalDelta;
      if (Math.abs(wheelAccumRef.current) >= 40) {
        stepCarousel(wheelAccumRef.current > 0 ? 1 : -1);
        wheelAccumRef.current = 0;
        wheelLockUntilRef.current = now + 260;
      }
    };

    el.addEventListener('wheel', handleWheel, {passive: false});
    return () => el.removeEventListener('wheel', handleWheel);
  }, [currentCategory, stepCarousel]);

  const handleStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    pointerStartRef.current = {x: e.clientX, y: e.clientY};
    didDragRef.current = false;
  };

  const handleStagePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointerStartRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) {
      didDragRef.current = true;
    }
  };

  const handleStagePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointerStartRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    pointerStartRef.current = null;

    if (Math.abs(dx) >= 38 && Math.abs(dx) > Math.abs(dy)) {
      stepCarousel(dx < 0 ? 1 : -1);
      window.setTimeout(() => {
        didDragRef.current = false;
      }, 60);
    } else {
      didDragRef.current = false;
    }
  };

  const handleStageKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepCarousel(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepCarousel(-1);
    }
  };

  const handleSelectShowcaseIndex = (targetIdx: number) => {
    const raw = (targetIdx - activeShowcaseIndex + totalShowcase) % totalShowcase;
    const delta = raw > 2 ? raw - totalShowcase : raw;
    if (delta !== 0) {
      setVirtualIndex((prev) => prev + delta);
    }
  };

  const lightboxIndex = lightboxCard
    ? showcaseCards.findIndex((c) => c.id === lightboxCard.id)
    : -1;

  const handleStepLightbox = (direction: -1 | 1) => {
    if (lightboxIndex < 0 || showcaseCards.length === 0) return;
    const nextIdx = (lightboxIndex + direction + totalShowcase) % totalShowcase;
    setLightboxCard(showcaseCards[nextIdx]);
    handleSelectShowcaseIndex(nextIdx);
  };

  const activeProjectIndex =
    currentCategory && activeProject
      ? orderedProjects.findIndex((p) => p.id === activeProject.id)
      : -1;

  const handleStepProject = (direction: -1 | 1) => {
    if (!currentCategory || activeProjectIndex < 0 || orderedProjects.length === 0) {
      return;
    }
    const total = orderedProjects.length;
    const nextIndex = (activeProjectIndex + direction + total) % total;
    setActiveProject(orderedProjects[nextIndex]);
  };

  if (currentCategory) {
    return (
      <section className="mx-auto min-h-[75vh] w-full max-w-6xl px-6 pt-20 pb-16 sm:px-10 sm:pt-24 lg:px-12">
        {/* Top Back Control & Category Switcher */}
        <div className="flex flex-col gap-4 border-b border-white/10 pb-5 md:flex-row md:items-center md:justify-between">
          <button
            type="button"
            onClick={() => onSelectCategory(null)}
            className="inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-medium whitespace-nowrap text-zinc-200 transition-colors hover:border-purple-300/50 hover:bg-white/[0.08] hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Portfolio</span>
          </button>

          <div
            role="tablist"
            aria-label="Portfolio categories"
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-[#12101d]/80 p-1.5"
          >
            {portfolioCategories.map((category) => {
              const isSelected = category.id === currentCategory.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectCategory(category.id)}
                  className={`min-h-9 cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    isSelected
                      ? 'bg-white text-[#0a0912]'
                      : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {category.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Header (Clean title without small top label) */}
        <div className="mt-6 max-w-3xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-4xl lg:text-5xl">
            {currentCategory.title}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-zinc-300 sm:text-base">
            {currentCategory.overview}
          </p>
        </div>

        <div className="my-6 h-px w-full bg-gradient-to-r from-transparent via-purple-400/45 to-transparent" />

        {/* Category Works Organized by Section Headings */}
        <div className="space-y-12">
          {groupedSections.map((section) => (
            <div key={section.heading}>
              <div className="mb-5 flex items-center gap-4">
                <h2 className="shrink-0 font-display text-2xl font-bold tracking-tight text-white sm:text-[26px]">
                  {section.heading}
                </h2>
                <div
                  aria-hidden="true"
                  className="h-px flex-1 bg-gradient-to-r from-purple-400/35 via-white/10 to-transparent"
                />
              </div>

              <div className="columns-1 gap-6 md:columns-2 lg:columns-3">
                {section.projects.map((project) => (
                  <article
                    key={project.id}
                    className="group mb-6 flex break-inside-avoid flex-col rounded-2xl border border-white/25 bg-white/[0.02] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_30px_rgba(0,0,0,0.2)] backdrop-blur-[2px] transition-colors duration-200 hover:border-purple-300/50 hover:bg-white/[0.05]"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => setActiveProject(project)}
                        aria-label={`Inspect ${project.title}`}
                        className="block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
                      >
                        <ProjectVisual project={project} />
                      </button>

                      <div className="mt-5">
                        <p className="text-xs text-zinc-400 tabular-nums">
                          {project.client} · {project.year}
                        </p>
                        <h3 className="mt-1.5 font-display text-xl font-bold tracking-tight text-white">
                          {project.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-300/90">
                          {project.summary}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                      <span className="truncate pr-3 text-xs text-zinc-400">
                        {project.tools}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveProject(project)}
                        className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-white hover:text-[#0a0912]"
                      >
                        <span>View Details</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Project Detail Modal / Lightbox */}
        {activeProject && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            onClick={() => setActiveProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 py-6 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/20 bg-[#110e1c] p-5 shadow-2xl sm:p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-purple-300/90 tabular-nums">
                    {currentCategory.title} · {activeProject.client} ·{' '}
                    {activeProject.year}
                  </p>
                  <h3
                    id="project-modal-title"
                    className="mt-1 font-display text-2xl font-bold text-white"
                  >
                    {activeProject.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  aria-label="Close project details"
                  className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5">
                <ProjectVisual project={activeProject} expanded />
              </div>

              <div className="mt-6 space-y-4">
                <p className="text-sm leading-relaxed text-zinc-200">
                  {activeProject.summary}
                </p>

                <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-medium text-zinc-400">
                      Deliverables
                    </p>
                    <p className="mt-1 text-sm text-white">
                      {activeProject.deliverables}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-zinc-400">
                      Tools Used
                    </p>
                    <p className="mt-1 text-sm text-white">
                      {activeProject.tools}
                    </p>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-4">
                  <p className="text-xs font-medium text-zinc-400">
                    Result &amp; Focus
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-300">
                    {activeProject.outcome}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStepProject(-1)}
                    className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepProject(1)}
                    className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveProject(null);
                    onNavigateContact();
                  }}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#0a0912] transition-colors hover:bg-zinc-100"
                >
                  <span>Inquire About Similar Work</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="mx-auto min-h-[75vh] w-full max-w-6xl px-6 pt-20 pb-16 sm:px-10 sm:pt-24 lg:px-12">
      {/* Portfolio Overview Header */}
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-5xl">
          Portfolio
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-300 sm:text-base">
          Scroll horizontally through the featured design cards below, or scroll
          down to open any of the four disciplines.
        </p>
      </div>

      {/* 5-Card Interactive Horizontal Depth Carousel (Plain, borderless stage with layered depth & blur) */}
      <div className="mt-5">
        <div
          ref={stageRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Featured portfolio showcase"
          tabIndex={0}
          onKeyDown={handleStageKeyDown}
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handleStagePointerUp}
          onPointerCancel={() => {
            pointerStartRef.current = null;
            didDragRef.current = false;
          }}
          className="relative flex h-[236px] w-full touch-pan-y items-center justify-center overflow-hidden [perspective:1400px] select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-400 sm:h-[324px] md:h-[382px] lg:h-[412px]"
        >
          {/* Ambient Subtle Backlight Behind Active Card */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 h-64 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/20 blur-[95px]"
          />

          {/* 5 Rotating / Sliding Cards */}
          {showcaseCards.map((card, idx) => {
            const raw =
              (idx - activeShowcaseIndex + totalShowcase) % totalShowcase;
            const delta = raw > 2 ? raw - totalShowcase : raw;
            const isCenter = delta === 0;
            const isSide = Math.abs(delta) === 1;

            const xOffset =
              delta === 0
                ? '0%'
                : isSide
                  ? `${delta * 54}%`
                  : `${delta * 44}%`;
            const cardScale = isCenter ? 1 : isSide ? 0.84 : 0.68;
            const cardRotateY = isCenter ? 0 : isSide ? delta * -14 : delta * -22;
            const cardOpacity = isCenter ? 1 : isSide ? 0.72 : 0.34;
            const cardBlur = isCenter
              ? 'blur(0px)'
              : isSide
                ? 'blur(4px)'
                : 'blur(9px)';
            const zIndex = isCenter ? 30 : isSide ? 20 : 10;

            return (
              <motion.div
                key={card.id}
                initial={false}
                animate={{
                  x: xOffset,
                  scale: cardScale,
                  rotateY: cardRotateY,
                  opacity: cardOpacity,
                }}
                transition={
                  prefersReducedMotion
                    ? {duration: 0.2}
                    : {duration: 0.48, ease: [0.16, 1, 0.3, 1]}
                }
                style={{
                  zIndex,
                  filter: cardBlur,
                  pointerEvents: Math.abs(delta) <= 1 ? 'auto' : 'none',
                }}
                className="absolute aspect-[4/3] w-[240px] sm:w-[360px] md:w-[440px] lg:w-[480px]"
              >
                <button
                  type="button"
                  onClick={() => {
                    if (didDragRef.current) return;
                    if (isCenter) {
                      setLightboxCard(card);
                    } else if (isSide) {
                      stepCarousel(delta > 0 ? 1 : -1);
                    }
                  }}
                  aria-label={
                    isCenter
                      ? `Inspect ${card.title}`
                      : `Rotate ${card.title} to center`
                  }
                  className={`group relative block h-full w-full cursor-pointer overflow-hidden rounded-2xl border text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 ${
                    isCenter
                      ? 'border-white/30 bg-[#120f21] shadow-[0_24px_60px_rgba(0,0,0,0.65)] hover:border-purple-300/60'
                      : 'border-white/15 bg-[#0e0c18] shadow-[0_14px_34px_rgba(0,0,0,0.5)]'
                  }`}
                >
                  <img
                    src={card.image}
                    alt={card.title}
                    loading={isCenter ? 'eager' : 'lazy'}
                    decoding="async"
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover select-none ${
                      isCenter
                        ? 'transition-transform duration-300 group-hover:scale-[1.03]'
                        : ''
                    }`}
                  />

                  {/* Scrim & Clean Metadata Overlay on Center Card */}
                  <div
                    className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#06050b]/95 via-[#06050b]/60 to-transparent px-4 pt-12 pb-3.5 transition-opacity duration-200 sm:px-5 sm:pb-4 ${
                      isCenter ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    <p className="text-[11px] font-medium text-purple-300/95">
                      {card.discipline}
                    </p>
                    <h2 className="mt-0.5 truncate font-display text-sm font-bold text-white sm:text-lg">
                      {card.title}
                    </h2>
                    <p className="mt-0.5 hidden truncate text-xs text-zinc-300/90 sm:block">
                      {card.caption}
                    </p>
                  </div>
                </button>
              </motion.div>
            );
          })}

          {/* Left & Right Arrow Controls */}
          <button
            type="button"
            onClick={() => stepCarousel(-1)}
            aria-label="Rotate cards left"
            className="absolute left-1 z-40 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/20 bg-[#0b0914]/80 text-white backdrop-blur-md transition-colors hover:border-purple-300/60 hover:bg-white hover:text-[#0a0912] sm:left-3 sm:h-11 sm:w-11"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => stepCarousel(1)}
            aria-label="Rotate cards right"
            className="absolute right-1 z-40 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/20 bg-[#0b0914]/80 text-white backdrop-blur-md transition-colors hover:border-purple-300/60 hover:bg-white hover:text-[#0a0912] sm:right-3 sm:h-11 sm:w-11"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Slide Switcher Dots (Clean, without counter or helper text) */}
        <div
          className="mt-3 flex items-center justify-center gap-2"
          role="tablist"
          aria-label="Choose featured card"
        >
          {showcaseCards.map((card, idx) => {
            const isSelected = idx === activeShowcaseIndex;
            return (
              <button
                key={card.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={`Show ${card.title}`}
                onClick={() => handleSelectShowcaseIndex(idx)}
                className={`h-2.5 cursor-pointer rounded-full transition-all duration-200 ${
                  isSelected
                    ? 'w-7 bg-purple-400'
                    : 'w-2.5 bg-white/25 hover:bg-white/45'
                }`}
              />
            );
          })}
        </div>
      </div>

      <div className="my-8 h-px w-full bg-gradient-to-r from-transparent via-purple-400/55 to-transparent shadow-[0_0_20px_rgba(168,85,247,0.45)]" />

      {/* 4 Main Category Sections Below */}
      <h2 className="mb-5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
        Browse by Section
      </h2>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {portfolioCategories.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => onSelectCategory(category.id)}
            className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-white/25 bg-white/[0.02] p-6 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_30px_rgba(0,0,0,0.2)] backdrop-blur-[2px] transition-colors duration-200 hover:border-purple-300/50 hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 sm:p-7"
          >
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-2xl font-bold tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]">
                    {category.title}
                  </h3>
                  <p className="mt-1 text-xs text-purple-300/90 tabular-nums">
                    {category.projects.length} Featured Projects
                  </p>
                </div>
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] text-zinc-200 transition-colors group-hover:bg-white group-hover:text-[#0a0912]">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>

              <p className="mt-2.5 text-sm leading-relaxed text-zinc-100/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)]">
                {category.shortSubtitle}
              </p>
            </div>

            <CategoryPreviewCardVisual categoryId={category.id} />

            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs font-semibold text-zinc-200 transition-colors group-hover:text-white">
              <span>Explore {category.title}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </div>
          </button>
        ))}
      </div>

      {/* Showcase Card Lightbox Modal */}
      {lightboxCard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="showcase-lightbox-title"
          onClick={() => setLightboxCard(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 py-6 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/20 bg-[#110e1c] p-5 shadow-2xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-purple-300/90">
                  {lightboxCard.discipline}
                </p>
                <h3
                  id="showcase-lightbox-title"
                  className="mt-1 font-display text-2xl font-bold text-white"
                >
                  {lightboxCard.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxCard(null)}
                aria-label="Close preview"
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 overflow-hidden rounded-xl border border-white/10 bg-black/40">
              <img
                src={lightboxCard.image}
                alt={lightboxCard.title}
                decoding="async"
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <p className="mt-4 text-sm leading-relaxed text-zinc-300">
              {lightboxCard.caption}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleStepLightbox(-1)}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleStepLightbox(1)}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setLightboxCard(null);
                  onNavigateContact();
                }}
                className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#0a0912] transition-colors hover:bg-zinc-100"
              >
                <span>Inquire About This Design</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
