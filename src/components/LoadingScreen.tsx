'use client';

import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {useEffect, useState} from 'react';

export default function LoadingScreen() {
  const [isVisible, setIsVisible] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    let minElapsed = false;
    let pageReady = document.readyState === 'complete';
    let dismissed = false;

    const tryDismiss = () => {
      if (!dismissed && minElapsed && pageReady) {
        dismissed = true;
        setIsVisible(false);
      }
    };

    const minTimer = window.setTimeout(() => {
      minElapsed = true;
      tryDismiss();
    }, prefersReducedMotion ? 250 : 750);

    const maxTimer = window.setTimeout(() => {
      if (!dismissed) {
        dismissed = true;
        setIsVisible(false);
      }
    }, 1800);

    const onLoad = () => {
      pageReady = true;
      tryDismiss();
    };

    if (!pageReady) {
      window.addEventListener('load', onLoad, {once: true});
    }

    if (document.fonts && typeof document.fonts.ready?.then === 'function') {
      document.fonts.ready
        .then(() => {
          pageReady = true;
          tryDismiss();
        })
        .catch(() => {});
    }

    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
      window.removeEventListener('load', onLoad);
    };
  }, [prefersReducedMotion]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="site-loader"
          role="status"
          aria-label="Loading portfolio"
          initial={{opacity: 1}}
          exit={{opacity: 0, scale: 1.02}}
          transition={{
            duration: prefersReducedMotion ? 0.2 : 0.55,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#07060c] pointer-events-auto"
        >
          {/* Subtle Ambient Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-72 w-72 rounded-full bg-purple-600/20 blur-[110px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-48 w-48 translate-x-10 translate-y-8 rounded-full bg-indigo-500/15 blur-[90px]"
          />

          <div className="relative flex flex-col items-center">
            {/* Orbital Spinner + Pulsing Logo */}
            <div className="relative flex h-24 w-24 items-center justify-center">
              {/* Outer Soft Halo */}
              <motion.div
                aria-hidden="true"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {scale: [0.94, 1.08, 0.94], opacity: [0.35, 0.7, 0.35]}
                }
                transition={{
                  duration: 2.2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="absolute inset-0 rounded-full bg-purple-500/20 blur-xl"
              />

              {/* Rotating Gradient Arc */}
              <motion.div
                aria-hidden="true"
                animate={prefersReducedMotion ? undefined : {rotate: 360}}
                transition={{
                  duration: 1.25,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className="absolute inset-0 rounded-full border-2 border-white/[0.07] border-t-purple-400 border-r-fuchsia-400/70"
              />

              {/* Inner Counter-Rotating Ring */}
              <motion.div
                aria-hidden="true"
                animate={prefersReducedMotion ? undefined : {rotate: -360}}
                transition={{
                  duration: 2.4,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className="absolute inset-2.5 rounded-full border border-white/[0.06] border-b-indigo-400/70"
              />

              {/* Pulsing Logo (No Box Container) */}
              <motion.img
                src="/assets/aistudio/logo-tar.png"
                alt=""
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {scale: [1, 1.08, 1], opacity: [0.88, 1, 0.88]}
                }
                transition={{
                  duration: 1.6,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="relative h-8 w-auto object-contain drop-shadow-[0_0_16px_rgba(168,85,247,0.4)] select-none"
              />
            </div>

            {/* Subtle Shimmer Line */}
            <div className="mt-6 h-[2px] w-28 overflow-hidden rounded-full bg-white/10">
              <motion.div
                aria-hidden="true"
                animate={
                  prefersReducedMotion ? undefined : {x: ['-100%', '220%']}
                }
                transition={{
                  duration: 1.15,
                  repeat: Infinity,
                  ease: [0.4, 0, 0.2, 1],
                }}
                className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-purple-400 to-transparent"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
