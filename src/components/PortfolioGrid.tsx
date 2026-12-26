'use client';

import {ArrowUpRight, Pause, Play} from 'lucide-react';
import {type KeyboardEvent, useState} from 'react';
import {type PortfolioCategoryId} from '../data/portfolioData';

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

interface PortfolioGridProps {
  onSelectCategory?: (category: PortfolioCategoryId) => void;
}

export default function PortfolioGrid({onSelectCategory}: PortfolioGridProps) {
  const [isReelPlaying, setIsReelPlaying] = useState(false);

  const handleOpenCategory = (category: PortfolioCategoryId) => {
    onSelectCategory?.(category);
  };

  const handleCardKeyDown = (
    e: KeyboardEvent<HTMLElement>,
    category: PortfolioCategoryId,
  ) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleOpenCategory(category);
    }
  };

  return (
    <section id="portfolio" className="relative w-full py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-6 sm:px-10 lg:px-12">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* 01 / Graphic Design */}
          <article
            role="button"
            tabIndex={0}
            aria-label="Open Graphic Design portfolio section"
            onClick={() => handleOpenCategory('graphic-design')}
            onKeyDown={(e) => handleCardKeyDown(e, 'graphic-design')}
            className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-white/25 bg-white/[0.02] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_30px_rgba(0,0,0,0.2)] backdrop-blur-[2px] transition-all duration-200 hover:-translate-y-0.5 hover:border-purple-300/50 hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 sm:p-7"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-2xl font-bold tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]">
                  Graphic Design
                </h2>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300 transition-all duration-200 group-hover:border-purple-300/40 group-hover:bg-purple-500/20 group-hover:text-white">
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-zinc-100/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)]">
                Social Media Creatives, Posters, Banners &amp; Digital Artworks
              </p>
            </div>

            {/* 3 Poster Artworks */}
            <div className="mt-6 grid grid-cols-3 gap-2 rounded-xl border border-white/15 bg-white/[0.02] p-2.5 sm:gap-2.5 sm:p-3">
              {/* Poster 1 */}
              <div className="relative flex h-28 flex-col justify-end overflow-hidden rounded-lg bg-gradient-to-b from-violet-600/45 via-fuchsia-700/40 to-[#140B24]/55 p-2 sm:p-2.5">
                <div className="absolute -top-3 -right-3 h-12 w-12 rounded-full bg-cyan-300/35 blur-md" />
                <div className="absolute top-3 left-3 h-8 w-8 rounded-full border border-white/30 bg-white/10" />
                <span className="relative font-display text-[9.5px] leading-tight font-bold tracking-wide text-white min-[380px]:text-[10.5px] sm:text-[11px]">
                  Social Media Creatives
                </span>
              </div>

              {/* Poster 2 */}
              <div className="relative flex h-28 flex-col justify-end overflow-hidden rounded-lg bg-gradient-to-b from-sky-500/45 via-rose-500/40 to-[#160F29]/55 p-2 sm:p-2.5">
                <div className="absolute top-3 right-3 h-10 w-10 rounded-full bg-amber-300/45 blur-sm" />
                <div className="absolute top-6 left-2.5 h-10 w-10 rotate-12 rounded-lg border border-white/25 bg-white/10" />
                <span className="relative font-display text-[9.5px] leading-tight font-bold tracking-wide text-white min-[380px]:text-[10.5px] sm:text-[11px]">
                  Banners
                </span>
              </div>

              {/* Poster 3 */}
              <div className="relative flex h-28 flex-col justify-end overflow-hidden rounded-lg bg-gradient-to-b from-amber-400/45 via-emerald-600/40 to-[#0D1A22]/55 p-2 sm:p-2.5">
                <div className="absolute top-2 left-1/2 h-11 w-11 -translate-x-1/2 rounded-full bg-yellow-200/35 blur-md" />
                <span className="relative font-display text-[9.5px] leading-tight font-bold tracking-wide text-white min-[380px]:text-[10.5px] sm:text-[11px]">
                  Brochure
                </span>
              </div>
            </div>
          </article>

          {/* 02 / Brand Identity */}
          <article
            role="button"
            tabIndex={0}
            aria-label="Open Branding portfolio section"
            onClick={() => handleOpenCategory('branding')}
            onKeyDown={(e) => handleCardKeyDown(e, 'branding')}
            className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-white/25 bg-white/[0.02] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_30px_rgba(0,0,0,0.2)] backdrop-blur-[2px] transition-all duration-200 hover:-translate-y-0.5 hover:border-purple-300/50 hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 sm:p-7"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-2xl font-bold tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]">
                  Brand Identity
                </h2>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300 transition-all duration-200 group-hover:border-purple-300/40 group-hover:bg-purple-500/20 group-hover:text-white">
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-zinc-100/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)]">
                Logos, Brand Guidelines, Visual Identity &amp; Print Collateral
              </p>
            </div>

            {/* Brand Collateral Showcase */}
            <div className="mt-6 grid grid-cols-12 gap-2.5 rounded-xl border border-white/15 bg-white/[0.02] p-3">
              {/* Dark & Light Logo Tiles */}
              <div className="col-span-4 flex flex-col gap-2">
                <div className="flex h-16 items-center justify-center rounded-lg border border-white/15 bg-[#161529]/50 text-white">
                  <BrandMarkIcon className="h-7 w-7" />
                </div>
                <div className="flex h-16 items-center justify-center rounded-lg bg-[#F4F3F8]/80 text-[#141224]">
                  <BrandMarkIcon className="h-7 w-7" />
                </div>
              </div>

              {/* Packaging Mockup */}
              <div className="col-span-4 flex items-end justify-center gap-1.5 rounded-lg bg-[#EAE6DF]/80 px-2 pt-3 pb-2.5 text-[#2B2118]">
                <div className="flex h-20 w-10 flex-col items-center justify-center rounded-sm bg-[#C9A882] shadow-sm">
                  <BrandMarkIcon className="h-4 w-4 text-[#2B2118]" />
                </div>
                <div className="flex h-14 w-7 flex-col items-center justify-center rounded-t-sm rounded-b-md bg-white shadow-sm ring-1 ring-black/10">
                  <BrandMarkIcon className="h-3 w-3 text-[#141224]" />
                </div>
              </div>

              {/* Brand Guidelines Spec Sheets */}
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
          </article>

          {/* 03 / Video & Motion */}
          <article
            role="button"
            tabIndex={0}
            aria-label="Open Video Editing portfolio section"
            onClick={() => handleOpenCategory('video-editing')}
            onKeyDown={(e) => handleCardKeyDown(e, 'video-editing')}
            className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-white/25 bg-white/[0.02] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_30px_rgba(0,0,0,0.2)] backdrop-blur-[2px] transition-all duration-200 hover:-translate-y-0.5 hover:border-purple-300/50 hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 sm:p-7"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-2xl font-bold tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]">
                  Video &amp; Motion
                </h2>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300 transition-all duration-200 group-hover:border-purple-300/40 group-hover:bg-purple-500/20 group-hover:text-white">
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-zinc-100/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)]">
                Promotional Videos, Motion Graphics, Reels &amp; Commercial Edits
              </p>
            </div>

            {/* Video NLE Timeline Mockup */}
            <div className="mt-6 overflow-hidden rounded-xl border border-white/15 bg-white/[0.02] p-3">
              {/* Top Window Bar */}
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

              {/* 3 Frame Previews + Play Button */}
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

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsReelPlaying((prev) => !prev);
                  }}
                  aria-label={
                    isReelPlaying ? 'Pause showreel preview' : 'Play showreel preview'
                  }
                  className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/65 text-white backdrop-blur-sm transition-transform duration-150 hover:scale-105 hover:bg-black/80 md:h-9 md:w-9"
                >
                  {isReelPlaying ? (
                    <Pause className="h-3.5 w-3.5 fill-white" />
                  ) : (
                    <Play className="ml-0.5 h-3.5 w-3.5 fill-white" />
                  )}
                </button>
              </div>

              {/* Timeline Tracks */}
              <div className="relative mt-3 space-y-1.5">
                <div
                  className={`absolute top-0 bottom-0 w-0.5 bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.8)] transition-all duration-700 ${
                    isReelPlaying ? 'left-3/4' : 'left-[48%]'
                  }`}
                />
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
          </article>

          {/* 04 / UI/UX Design */}
          <article
            role="button"
            tabIndex={0}
            aria-label="Open UI/UX Design portfolio section"
            onClick={() => handleOpenCategory('ui-ux')}
            onKeyDown={(e) => handleCardKeyDown(e, 'ui-ux')}
            className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-white/25 bg-white/[0.02] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_30px_rgba(0,0,0,0.2)] backdrop-blur-[2px] transition-all duration-200 hover:-translate-y-0.5 hover:border-purple-300/50 hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 sm:p-7"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-2xl font-bold tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]">
                  UI/UX Design
                </h2>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300 transition-all duration-200 group-hover:border-purple-300/40 group-hover:bg-purple-500/20 group-hover:text-white">
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-zinc-100/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)]">
                Websites, Mobile Apps, Dashboards &amp; Prototypes
              </p>
            </div>

            {/* UI Showcase Mockup */}
            <div className="mt-6 overflow-hidden rounded-xl border border-white/15 bg-white/[0.02] p-3.5">
              <div className="grid grid-cols-12 items-end gap-2.5">
                {/* Left Mobile Frame */}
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

                {/* Center Tablet / Dashboard Frame */}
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

                {/* Right Mobile Frame */}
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
          </article>
        </div>
      </div>
    </section>
  );
}
