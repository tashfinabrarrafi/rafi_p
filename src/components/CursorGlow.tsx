'use client';

import {useEffect, useRef, useState} from 'react';
import {type PortraitRect} from './ScrollCanvas';

interface CursorGlowProps {
  excludeRect?: PortraitRect | null;
}

export default function CursorGlow({excludeRect = null}: CursorGlowProps) {
  const glowRef = useRef<HTMLDivElement>(null);
  const excludeRectRef = useRef<PortraitRect | null>(excludeRect);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    excludeRectRef.current = excludeRect;
  }, [excludeRect]);

  useEffect(() => {
    const finePointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncEnabled = () => {
      setEnabled(finePointerMq.matches && !reducedMotionMq.matches);
    };

    syncEnabled();
    finePointerMq.addEventListener('change', syncEnabled);
    reducedMotionMq.addEventListener('change', syncEnabled);

    return () => {
      finePointerMq.removeEventListener('change', syncEnabled);
      reducedMotionMq.removeEventListener('change', syncEnabled);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const el = glowRef.current;
    if (!el) return;

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.5;
    let currentX = targetX;
    let currentY = targetY;
    let visible = false;
    let rafId = 0;
    let lastTime = performance.now();

    const applyTransform = () => {
      el.style.transform = `translate3d(${(currentX - 280).toFixed(1)}px, ${(currentY - 280).toFixed(1)}px, 0)`;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const factor = 1 - Math.exp(-10 * dt);
      const dx = targetX - currentX;
      const dy = targetY - currentY;

      currentX += dx * factor;
      currentY += dy * factor;
      applyTransform();

      if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentX = targetX;
        currentY = targetY;
        applyTransform();
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const isPointerInsidePhoto = (e: PointerEvent) => {
      const rect = excludeRectRef.current;
      if (!rect) return false;
      const inBounds =
        e.clientX >= rect.left &&
        e.clientX <= rect.left + rect.width &&
        e.clientY >= rect.top &&
        e.clientY <= rect.top + rect.height;
      if (!inBounds) return false;

      // Allow glow around foreground UI elements (nav, tools carousel, cards, footer)
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest('header, footer, #tools, #portfolio, button, a')) {
        return false;
      }
      return true;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') {
        if (visible) {
          visible = false;
          el.style.opacity = '0';
        }
        return;
      }

      if (isPointerInsidePhoto(e)) {
        if (visible) {
          visible = false;
          el.style.opacity = '0';
        }
        targetX = e.clientX;
        targetY = e.clientY;
        return;
      }

      if (!visible) {
        currentX = e.clientX;
        currentY = e.clientY;
        applyTransform();
        visible = true;
        el.style.opacity = '1';
      }

      targetX = e.clientX;
      targetY = e.clientY;
      startLoop();
    };

    const hideGlow = () => {
      if (visible) {
        visible = false;
        el.style.opacity = '0';
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        hideGlow();
      }
    };

    window.addEventListener('pointermove', handlePointerMove, {passive: true});
    document.addEventListener('mouseleave', hideGlow);
    window.addEventListener('mouseout', handleMouseOut);
    window.addEventListener('blur', hideGlow);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', hideGlow);
      window.removeEventListener('mouseout', handleMouseOut);
      window.removeEventListener('blur', hideGlow);
    };
  }, [enabled]);

  if (!enabled) return null;

  const maskValue = excludeRect
    ? `radial-gradient(ellipse ${Math.round(excludeRect.width * 0.46)}px ${Math.round(
        excludeRect.height * 0.52,
      )}px at ${Math.round(excludeRect.left + excludeRect.width * 0.5)}px ${Math.round(
        excludeRect.top + excludeRect.height * 0.5,
      )}px, transparent 0%, transparent 72%, rgba(0,0,0,0.45) 88%, black 100%)`
    : undefined;

  return (
    <div
      aria-hidden="true"
      style={
        maskValue
          ? {
              maskImage: maskValue,
              WebkitMaskImage: maskValue,
            }
          : undefined
      }
      className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
    >
      <div
        ref={glowRef}
        style={{
          opacity: 0,
          background:
            'radial-gradient(circle at center, rgba(168, 85, 247, 0.13) 0%, rgba(139, 92, 246, 0.065) 30%, rgba(99, 102, 241, 0.025) 55%, transparent 74%)',
        }}
        className="h-[560px] w-[560px] rounded-full mix-blend-screen transition-opacity duration-300 ease-out will-change-transform"
      />
    </div>
  );
}
