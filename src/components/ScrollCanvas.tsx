'use client';

import {useEffect, useRef} from 'react';
import {FRAME_URLS} from '../frames';

export interface PortraitRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

type DrawableFrame = ImageBitmap | HTMLImageElement;

function getFrameDimensions(frame: DrawableFrame): {w: number; h: number} {
  if ('naturalWidth' in frame) {
    return {w: frame.naturalWidth, h: frame.naturalHeight};
  }
  return {w: frame.width, h: frame.height};
}

function drawFrameFitted(
  ctx: CanvasRenderingContext2D,
  frame: DrawableFrame,
  canvasWidth: number,
  canvasHeight: number,
  dpr: number,
  alpha: number,
): PortraitRect | null {
  const {w: imgW, h: imgH} = getFrameDimensions(frame);
  if (imgW === 0 || imgH === 0) return null;

  const canvasAspect = canvasWidth / canvasHeight;
  const topOffset = Math.round(52 * dpr);
  const availH = Math.max(1, canvasHeight - topOffset);

  const isWideEnoughForHeightFit = canvasAspect >= 0.72;
  const isMobilePortrait = !isWideEnoughForHeightFit && canvasWidth / dpr < 640;
  const scale = isWideEnoughForHeightFit
    ? availH / imgH
    : isMobilePortrait
      ? Math.max(canvasWidth / imgW, (availH * 0.55) / imgH)
      : Math.max(canvasWidth / imgW, (availH * 0.65) / imgH);

  const drawW = imgW * scale;
  const drawH = imgH * scale;
  const dx = (canvasWidth - drawW) * 0.5;
  const minMobilePortraitTop = Math.round(162 * dpr);
  const dy = isWideEnoughForHeightFit
    ? topOffset
    : isMobilePortrait
      ? minMobilePortraitTop +
        Math.max(
          0,
          (canvasHeight - minMobilePortraitTop - drawH - Math.round(230 * dpr)) * 0.35,
        )
      : topOffset + Math.max(0, (availH - drawH) * 0.16);

  ctx.globalAlpha = alpha;
  ctx.drawImage(frame, dx, dy, drawW, drawH);

  // Feather top and side edges smoothly into #07060c when the frame is inset
  ctx.globalAlpha = 1;
  if (dy > 0) {
    const topFeatherEnd = dy + drawH * 0.1;
    const topGrad = ctx.createLinearGradient(0, dy - 1, 0, topFeatherEnd);
    topGrad.addColorStop(0, '#07060c');
    topGrad.addColorStop(1, 'rgba(7, 6, 12, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, canvasWidth, topFeatherEnd);
  }

  if (!isWideEnoughForHeightFit && dy + drawH < canvasHeight) {
    const bottomY = dy + drawH;
    const bottomFeatherStart = bottomY - drawH * 0.1;
    const bottomGrad = ctx.createLinearGradient(0, bottomFeatherStart, 0, bottomY + 1);
    bottomGrad.addColorStop(0, 'rgba(7, 6, 12, 0)');
    bottomGrad.addColorStop(1, '#07060c');
    ctx.fillStyle = bottomGrad;
    ctx.fillRect(0, bottomFeatherStart, canvasWidth, canvasHeight - bottomFeatherStart);
  }

  if (dx > 0) {
    const leftFeatherEnd = dx + drawW * 0.16;
    const leftGrad = ctx.createLinearGradient(dx - 1, 0, leftFeatherEnd, 0);
    leftGrad.addColorStop(0, '#07060c');
    leftGrad.addColorStop(1, 'rgba(7, 6, 12, 0)');
    ctx.fillStyle = leftGrad;
    ctx.fillRect(0, 0, leftFeatherEnd, canvasHeight);

    const rightEdge = dx + drawW;
    const rightFeatherStart = rightEdge - drawW * 0.16;
    const rightGrad = ctx.createLinearGradient(rightFeatherStart, 0, rightEdge + 1, 0);
    rightGrad.addColorStop(0, 'rgba(7, 6, 12, 0)');
    rightGrad.addColorStop(1, '#07060c');
    ctx.fillStyle = rightGrad;
    ctx.fillRect(rightFeatherStart, 0, canvasWidth - rightFeatherStart, canvasHeight);
  }

  return {
    left: dx / dpr,
    top: dy / dpr,
    width: drawW / dpr,
    height: drawH / dpr,
  };
}

function findNearestReadyFrame(
  frames: (DrawableFrame | null)[],
  targetIndex: number,
): DrawableFrame | null {
  const direct = frames[targetIndex];
  if (direct) return direct;

  const maxDist = frames.length;
  for (let d = 1; d < maxDist; d++) {
    if (targetIndex - d >= 0 && frames[targetIndex - d]) {
      return frames[targetIndex - d];
    }
    if (targetIndex + d < frames.length && frames[targetIndex + d]) {
      return frames[targetIndex + d];
    }
  }
  return null;
}

export default function ScrollCanvas({
  onPortraitRectChange,
}: {
  onPortraitRectChange?: (rect: PortraitRect | null) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onRectChangeRef = useRef(onPortraitRectChange);

  useEffect(() => {
    onRectChangeRef.current = onPortraitRectChange;
  }, [onPortraitRectChange]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d', {alpha: false});
    if (!ctx) return;

    let lastReportedRect: PortraitRect | null = null;

    let disposed = false;
    const frameCount = FRAME_URLS.length;
    const loadedFrames: (DrawableFrame | null)[] = new Array(frameCount).fill(
      null,
    );
    const createdBitmaps: ImageBitmap[] = [];

    const reducedMotionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    );
    let prefersReducedMotion = reducedMotionQuery.matches;
    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
    };
    reducedMotionQuery.addEventListener('change', handleMotionChange);

    let targetProgress = 0;
    let currentProgress = 0;
    let needsRender = true;
    let lastTimestamp = performance.now();
    let rafId = 0;

    const computeScrollProgress = (): number => {
      const scrollable = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const raw = window.scrollY / scrollable;
      return Math.min(1, Math.max(0, raw));
    };

    const syncCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const nextWidth = Math.max(1, Math.round(rect.width * dpr));
      const nextHeight = Math.max(1, Math.round(rect.height * dpr));

      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        needsRender = true;
      }
    };

    const renderFrame = (progress: number) => {
      const cw = canvas.width;
      const ch = canvas.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);

      const floatIndex = progress * (frameCount - 1);
      const lowerIndex = Math.floor(floatIndex);
      const upperIndex = Math.min(frameCount - 1, lowerIndex + 1);
      const frac = floatIndex - lowerIndex;

      const lowerFrame = findNearestReadyFrame(loadedFrames, lowerIndex);
      if (!lowerFrame) return;

      ctx.globalAlpha = 1;
      ctx.fillStyle = '#07060c';
      ctx.fillRect(0, 0, cw, ch);

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      const rect = drawFrameFitted(ctx, lowerFrame, cw, ch, dpr, 1);
      if (rect && onRectChangeRef.current) {
        const prev = lastReportedRect;
        if (
          !prev ||
          Math.abs(prev.left - rect.left) > 1.5 ||
          Math.abs(prev.top - rect.top) > 1.5 ||
          Math.abs(prev.width - rect.width) > 1.5 ||
          Math.abs(prev.height - rect.height) > 1.5
        ) {
          lastReportedRect = rect;
          onRectChangeRef.current(rect);
        }
      }

      if (!prefersReducedMotion && upperIndex !== lowerIndex && frac > 0.005) {
        const upperFrame = loadedFrames[upperIndex];
        if (upperFrame && upperFrame !== lowerFrame) {
          drawFrameFitted(ctx, upperFrame, cw, ch, dpr, frac);
        }
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      if (disposed) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      if (prefersReducedMotion) {
        if (currentProgress !== targetProgress) {
          currentProgress = targetProgress;
          needsRender = true;
        }
      } else {
        const diff = targetProgress - currentProgress;
        if (Math.abs(diff) > 0.00008) {
          const factor = 1 - Math.exp(-16 * dt);
          currentProgress += diff * factor;
          needsRender = true;
        } else if (currentProgress !== targetProgress) {
          currentProgress = targetProgress;
          needsRender = true;
        }
      }

      if (needsRender) {
        renderFrame(currentProgress);
        needsRender = false;
      }

      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetProgress = computeScrollProgress();
    };

    const resizeObserver = new ResizeObserver(() => {
      syncCanvasSize();
      targetProgress = computeScrollProgress();
    });
    resizeObserver.observe(container);
    resizeObserver.observe(document.documentElement);

    syncCanvasSize();
    targetProgress = computeScrollProgress();
    currentProgress = targetProgress;

    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('resize', syncCanvasSize, {passive: true});

    const loadFrame = (index: number, highPriority = false): Promise<void> =>
      new Promise((resolve) => {
        if (disposed) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = 'async';
        if (highPriority) {
          img.fetchPriority = 'high';
        }
        img.src = FRAME_URLS[index];
        img.onload = async () => {
          if (disposed) {
            resolve();
            return;
          }
          let ready: DrawableFrame = img;
          if (typeof createImageBitmap === 'function') {
            try {
              const bitmap = await createImageBitmap(img);
              if (disposed) {
                bitmap.close();
                resolve();
                return;
              }
              createdBitmaps.push(bitmap);
              ready = bitmap;
            } catch {
              ready = img;
            }
          }
          loadedFrames[index] = ready;
          needsRender = true;
          resolve();
        };
        img.onerror = () => {
          resolve();
        };
      });

    let sequenceStarted = false;
    let idleTimerId = 0;
    let idleCallbackId: number | null = null;
    const winWithIdle = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: {timeout: number}) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const startRemainingFrames = () => {
      if (disposed || sequenceStarted) return;
      sequenceStarted = true;
      window.removeEventListener('scroll', startRemainingFrames);
      window.removeEventListener('pointerdown', startRemainingFrames);
      window.removeEventListener('wheel', startRemainingFrames);
      window.removeEventListener('touchstart', startRemainingFrames);
      window.removeEventListener('load', scheduleRemainingFrames);
      if (idleTimerId) {
        window.clearTimeout(idleTimerId);
        idleTimerId = 0;
      }
      if (idleCallbackId !== null && winWithIdle.cancelIdleCallback) {
        winWithIdle.cancelIdleCallback(idleCallbackId);
        idleCallbackId = null;
      }

      const concurrency = 4;
      let nextIndex = 1;
      const runWorker = async () => {
        while (!disposed && nextIndex < frameCount) {
          const current = nextIndex;
          nextIndex += 1;
          await loadFrame(current);
        }
      };
      for (let w = 0; w < concurrency; w++) {
        void runWorker();
      }
    };

    const scheduleRemainingFrames = () => {
      if (disposed || sequenceStarted) return;
      if (winWithIdle.requestIdleCallback) {
        idleCallbackId = winWithIdle.requestIdleCallback(startRemainingFrames, {
          timeout: 350,
        });
      } else {
        idleTimerId = window.setTimeout(startRemainingFrames, 150);
      }
    };

    window.addEventListener('scroll', startRemainingFrames, {
      passive: true,
      once: true,
    });
    window.addEventListener('pointerdown', startRemainingFrames, {
      passive: true,
      once: true,
    });
    window.addEventListener('wheel', startRemainingFrames, {
      passive: true,
      once: true,
    });
    window.addEventListener('touchstart', startRemainingFrames, {
      passive: true,
      once: true,
    });

    void loadFrame(0, true).then(() => {
      if (disposed || sequenceStarted) return;
      if (document.readyState === 'complete') {
        scheduleRemainingFrames();
      } else {
        window.addEventListener('load', scheduleRemainingFrames, {once: true});
        idleTimerId = window.setTimeout(startRemainingFrames, 600);
      }
    });

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (idleTimerId) window.clearTimeout(idleTimerId);
      if (idleCallbackId !== null && winWithIdle.cancelIdleCallback) {
        winWithIdle.cancelIdleCallback(idleCallbackId);
      }
      resizeObserver.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', syncCanvasSize);
      window.removeEventListener('scroll', startRemainingFrames);
      window.removeEventListener('pointerdown', startRemainingFrames);
      window.removeEventListener('wheel', startRemainingFrames);
      window.removeEventListener('touchstart', startRemainingFrames);
      window.removeEventListener('load', scheduleRemainingFrames);
      reducedMotionQuery.removeEventListener('change', handleMotionChange);
      for (const bitmap of createdBitmaps) {
        bitmap.close();
      }
      onRectChangeRef.current?.(null);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#07060c]"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
