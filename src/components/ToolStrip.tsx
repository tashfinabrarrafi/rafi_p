'use client';

import {useReducedMotion} from 'motion/react';
import {type ReactNode, useEffect, useRef, useState} from 'react';
import {useCms} from '../context/CmsContext';
import {type HomeToolItem, sanitizeMediaSrc} from '../data/cmsTypes';

export function renderHomeToolIcon(tool: HomeToolItem): ReactNode {
  const safeImg = sanitizeMediaSrc(tool.customImageUrl);
  if (safeImg) {
    return (
      <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-white/5 ring-1 ring-white/15">
        <img
          src={safeImg}
          alt={tool.title}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain p-1"
        />
      </div>
    );
  }

  switch (tool.iconPreset) {
    case 'illustrator':
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#330000] ring-1 ring-[#FF9A00]/45">
          <span className="font-display text-base font-bold tracking-tight text-[#FF9A00]">
            Ai
          </span>
        </div>
      );
    case 'photoshop':
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#001E36] ring-1 ring-[#31A8FF]/45">
          <span className="font-display text-base font-bold tracking-tight text-[#31A8FF]">
            Ps
          </span>
        </div>
      );
    case 'indesign':
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#49021F] ring-1 ring-[#FF3366]/45">
          <span className="font-display text-base font-bold tracking-tight text-[#FF3366]">
            Id
          </span>
        </div>
      );
    case 'figma':
      return (
        <svg viewBox="0 0 24 24" className="h-8 w-8 sm:h-7 sm:w-7" aria-hidden="true">
          <path d="M8.5 2h3.5v7H8.5a3.5 3.5 0 1 1 0-7z" fill="#F24E1E" />
          <path d="M12 2h3.5a3.5 3.5 0 1 1 0 7H12V2z" fill="#FF7262" />
          <path d="M15.5 9a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z" fill="#1ABCFE" />
          <path d="M8.5 9H12v7H8.5a3.5 3.5 0 1 1 0-7z" fill="#A259FF" />
          <path d="M8.5 16H12v3.5a3.5 3.5 0 1 1-3.5-3.5z" fill="#0ACF83" />
        </svg>
      );
    case 'canva':
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#00C4CC] via-[#2B82DF] to-[#7D2AE8] ring-1 ring-white/25">
          <span className="font-display text-xl leading-none font-bold italic text-white">
            C
          </span>
        </div>
      );
    case 'filmora':
      return (
        <svg viewBox="0 0 24 24" className="h-8 w-8 sm:h-7 sm:w-7" aria-hidden="true">
          <path
            d="M6.5 4.5l6.5 6.5-3.2 3.2-6.5-6.5a1.5 1.5 0 0 1 0-2.1l1.1-1.1a1.5 1.5 0 0 1 2.1 0z"
            fill="#60E8D4"
          />
          <path
            d="M17.5 11.5l-6.5 6.5-3.2-3.2 6.5-6.5a1.5 1.5 0 0 1 2.1 0l1.1 1.1a1.5 1.5 0 0 1 0 2.1z"
            fill="#13B5A2"
          />
        </svg>
      );
    case 'capcut':
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white">
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
            <path
              d="M4.5 7.2L15.8 12 4.5 16.8v-2.4l6.2-2.4-6.2-2.4V7.2zm15 0v2.4L13.3 12l6.2 2.4v2.4L8.2 12l11.3-4.8z"
              fill="#090A0F"
            />
          </svg>
        </div>
      );
    case 'meta-suite':
      return (
        <div className="flex h-10 w-10 flex-col items-center justify-center rounded-xl bg-[#0A1D3D] ring-1 ring-[#0081FB]/50">
          <svg viewBox="0 0 24 14" className="h-4 w-7" aria-hidden="true">
            <path
              d="M7.2 2.5C4.5 2.5 2.5 4.8 2.5 7.5c0 2.3 1.5 4 3.4 4 1.8 0 3.1-1.3 4.8-3.9l1.3-2 1.3 2c1.7 2.6 3 3.9 4.8 3.9 1.9 0 3.4-1.7 3.4-4 0-2.7-2-5-4.7-5-1.8 0-3.2 1.1-4.8 3.5C10.4 3.6 9 2.5 7.2 2.5z"
              fill="none"
              stroke="#38A3FF"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="mt-0.5 text-[7px] leading-none font-bold tracking-wide text-sky-200 uppercase">
            Suite
          </span>
        </div>
      );
    case 'meta-ads':
      return (
        <div className="flex h-10 w-10 flex-col items-center justify-center rounded-xl bg-[#0B2230] ring-1 ring-[#00C2FF]/50">
          <svg viewBox="0 0 24 14" className="h-4 w-6" aria-hidden="true">
            <rect x="3" y="8" width="3.5" height="5" rx="1" fill="#38BDF8" />
            <rect x="10.25" y="4.5" width="3.5" height="8.5" rx="1" fill="#22D3EE" />
            <rect x="17.5" y="1.5" width="3.5" height="11.5" rx="1" fill="#34D399" />
          </svg>
          <span className="mt-0.5 text-[7px] leading-none font-bold tracking-wider text-cyan-200 uppercase">
            Ads
          </span>
        </div>
      );
    case 'word':
      return (
        <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#185ABD]">
          <span className="font-display text-base font-bold text-white">W</span>
        </div>
      );
    case 'excel':
      return (
        <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#107C41]">
          <span className="font-display text-base font-bold text-white">X</span>
        </div>
      );
    case 'powerpoint':
      return (
        <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#D24726]">
          <span className="font-display text-base font-bold text-white">P</span>
        </div>
      );
    default: {
      const code = (tool.customCode || tool.title.slice(0, 2) || 'Ap').slice(0, 3);
      return (
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-white/25 ${tool.customBg || 'bg-[#1f1938]'}`}
        >
          <span
            className={`font-display text-base font-bold tracking-tight ${tool.customText || 'text-purple-200'}`}
          >
            {code}
          </span>
        </div>
      );
    }
  }
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function getSlotVisuals(absD: number) {
  if (absD <= 1) {
    return {
      scale: lerp(1.0, 0.78, absD),
      blur: 0,
      opacity: lerp(1.0, 0.9, absD),
    };
  }
  if (absD <= 2) {
    const t = absD - 1;
    return {
      scale: lerp(0.78, 0.58, t),
      blur: lerp(0, 0.6, t),
      opacity: lerp(0.9, 0.72, t),
    };
  }
  if (absD <= 2.7) {
    const t = (absD - 2) / 0.7;
    return {
      scale: lerp(0.58, 0.45, t),
      blur: lerp(0.6, 11, t),
      opacity: lerp(0.72, 0.34, t),
    };
  }
  if (absD <= 3.7) {
    const t = (absD - 2.7) / 1.0;
    return {
      scale: lerp(0.45, 0.36, t),
      blur: lerp(11, 15, t),
      opacity: lerp(0.34, 0, t),
    };
  }
  return {
    scale: 0.36,
    blur: 15,
    opacity: 0,
  };
}

export default function ToolStrip() {
  const {cms} = useCms();
  const tools = cms.home.tools;
  const total = tools.length;
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [centerIndex, setCenterIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const glideTargetRef = useRef<number | null>(null);
  const stageWidthRef = useRef(960);
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    movedDistance: 0,
  });

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || total === 0) return;

    const updateWidth = () => {
      stageWidthRef.current = stage.clientWidth || 960;
    };
    updateWidth();

    const ro = new ResizeObserver(updateWidth);
    ro.observe(stage);

    let rafId = 0;
    let lastTime = performance.now();
    let lastReportedCenter = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!dragStateRef.current.active) {
        if (glideTargetRef.current !== null) {
          const diff = glideTargetRef.current - offsetRef.current;
          if (Math.abs(diff) < 0.004) {
            offsetRef.current = glideTargetRef.current;
            glideTargetRef.current = null;
          } else {
            offsetRef.current += diff * (1 - Math.exp(-9 * dt));
          }
        } else {
          if (Math.abs(velocityRef.current) > 0.002) {
            offsetRef.current += velocityRef.current * dt;
            velocityRef.current *= Math.exp(-4.8 * dt);
          } else {
            velocityRef.current = 0;
          }

          if (!prefersReducedMotion) {
            offsetRef.current += 0.42 * dt;
          }
        }
      }

      const w = stageWidthRef.current;
      const isCompact = w < 640;
      const stepX = isCompact
        ? Math.max(60, Math.min(82, w * 0.19))
        : Math.max(68, Math.min(90, w * 0.095));

      const currentOffset = offsetRef.current;
      const rounded = ((Math.round(currentOffset) % total) + total) % total;
      if (rounded !== lastReportedCenter) {
        lastReportedCenter = rounded;
        setCenterIndex(rounded);
      }

      for (let i = 0; i < total; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;

        let d = ((i - currentOffset) % total + total) % total;
        if (d > total / 2) d -= total;

        const absD = Math.abs(d);
        const {scale, blur, opacity} = getSlotVisuals(absD);
        const sign = d < 0 ? -1 : 1;
        const x =
          sign * (absD * stepX * (1 - Math.min(absD, 3.6) * 0.042));

        el.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none';
        el.style.zIndex = String(Math.round((4 - Math.min(absD, 4)) * 10));
        el.style.pointerEvents = absD <= 2.35 ? 'auto' : 'none';
        el.style.visibility = opacity <= 0.01 ? 'hidden' : 'visible';

        const isCenter = absD < 0.38;
        el.dataset.center = isCenter ? 'true' : 'false';
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [prefersReducedMotion, total]);

  const getStepX = () => {
    const w = stageWidthRef.current;
    return w < 640
      ? Math.max(60, Math.min(82, w * 0.19))
      : Math.max(68, Math.min(90, w * 0.095));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    glideTargetRef.current = null;
    velocityRef.current = 0;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      lastX: e.clientX,
      lastTime: performance.now(),
      movedDistance: 0,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    const now = performance.now();
    const dx = e.clientX - dragStateRef.current.lastX;
    const dt = Math.max(0.008, (now - dragStateRef.current.lastTime) / 1000);
    const stepX = getStepX();
    const deltaItems = -dx / stepX;

    offsetRef.current += deltaItems;
    velocityRef.current = deltaItems / dt;
    dragStateRef.current.lastX = e.clientX;
    dragStateRef.current.lastTime = now;
    dragStateRef.current.movedDistance += Math.abs(dx);
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    velocityRef.current = Math.max(-14, Math.min(14, velocityRef.current));
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const absX = Math.abs(e.deltaX);
    const absY = Math.abs(e.deltaY);
    const delta = absX > absY ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (Math.abs(delta) < 1) return;

    e.preventDefault();
    glideTargetRef.current = null;
    const stepX = getStepX();
    offsetRef.current += delta / (stepX * 1.15);
    velocityRef.current = (delta / stepX) * 1.6;
  };

  const handleFocusItem = (index: number) => {
    if (dragStateRef.current.movedDistance > 6 || total === 0) return;
    const current = offsetRef.current;
    let d = ((index - current) % total + total) % total;
    if (d > total / 2) d -= total;
    velocityRef.current = 0;
    glideTargetRef.current = current + d;
  };

  if (total === 0) {
    return null;
  }

  return (
    <section
      aria-label="Creative and productivity tools"
      className="relative w-full py-10 mobile-landscape:mt-4 mobile-landscape:pt-12"
    >
      <div className="mx-auto max-w-6xl px-6 sm:px-10 lg:px-12">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-purple-400/55 to-transparent shadow-[0_0_20px_rgba(168,85,247,0.45)]" />

        <div className="py-7 sm:py-8">
          <div
            ref={stageRef}
            role="region"
            aria-roledescription="carousel"
            aria-label="Creative software and tools spotlight"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onWheel={handleWheel}
            style={{
              maskImage:
                'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
            }}
            className={`relative flex h-24 w-full touch-pan-y items-center justify-center overflow-hidden select-none sm:h-24 ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {tools.map((tool, index) => (
              <button
                key={tool.id}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                type="button"
                title={tool.title}
                aria-label={tool.title}
                onClick={() => handleFocusItem(index)}
                className="group absolute flex h-16 w-16 cursor-pointer items-center justify-center rounded-2xl border border-white/15 bg-[#141122]/85 backdrop-blur-md transition-[border-color,box-shadow] duration-200 will-change-transform hover:border-purple-300/45 data-[center=true]:border-purple-400/55 data-[center=true]:bg-[#19142b]/95 data-[center=true]:shadow-[0_0_32px_rgba(168,85,247,0.35),inset_0_1px_0_rgba(255,255,255,0.22)] sm:h-[72px] sm:w-[72px]"
              >
                {renderHomeToolIcon(tool)}
              </button>
            ))}
          </div>

          <p className="mt-2 text-center font-display text-xs font-medium tracking-wide text-zinc-300/90 sm:text-sm">
            {tools[centerIndex % total]?.title}
          </p>
        </div>

        <div className="h-px w-full bg-gradient-to-r from-transparent via-purple-400/55 to-transparent shadow-[0_0_20px_rgba(168,85,247,0.45)]" />
      </div>
    </section>
  );
}
