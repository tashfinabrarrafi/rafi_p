'use client';

import {useReducedMotion} from 'motion/react';
import {useEffect, useState} from 'react';

const ROLES = [
  'Graphic Designer',
  'Video Editor',
  'UI/UX Designer',
  'Brand Identity Designer',
];

export default function HeroTypewriter() {
  const prefersReducedMotion = useReducedMotion();
  const [roleIndex, setRoleIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [phase, setPhase] = useState<'typing' | 'pausing' | 'erasing'>('typing');

  useEffect(() => {
    if (prefersReducedMotion) {
      const timer = window.setInterval(() => {
        setRoleIndex((prev) => (prev + 1) % ROLES.length);
      }, 2600);
      return () => window.clearInterval(timer);
    }

    const currentRole = ROLES[roleIndex];
    let timeoutId = 0;

    if (phase === 'typing') {
      if (charCount < currentRole.length) {
        timeoutId = window.setTimeout(() => {
          setCharCount((prev) => prev + 1);
        }, 62);
      } else {
        timeoutId = window.setTimeout(() => {
          setPhase('pausing');
        }, 1450);
      }
    } else if (phase === 'pausing') {
      timeoutId = window.setTimeout(() => {
        setPhase('erasing');
      }, 150);
    } else {
      if (charCount > 0) {
        timeoutId = window.setTimeout(() => {
          setCharCount((prev) => prev - 1);
        }, 36);
      } else {
        timeoutId = window.setTimeout(() => {
          setRoleIndex((prev) => (prev + 1) % ROLES.length);
          setPhase('typing');
        }, 260);
      }
    }

    return () => window.clearTimeout(timeoutId);
  }, [charCount, phase, prefersReducedMotion, roleIndex]);

  const currentRole = ROLES[roleIndex];
  const displayedText = prefersReducedMotion
    ? currentRole
    : currentRole.slice(0, charCount);

  return (
    <p
      aria-live="polite"
      className="mt-1.5 min-h-[1.35em] font-display text-[11.5px] leading-[1.35] font-semibold tracking-tight text-white/95 sm:mt-3 sm:min-h-[1.625em] sm:text-[clamp(0.95rem,1.35vw,1.25rem)] sm:leading-relaxed mobile-landscape:mt-1.5 mobile-landscape:min-h-[1.35em] mobile-landscape:text-[11.5px] mobile-landscape:leading-snug"
    >
      <span className="text-zinc-300/95">I am a </span>
      <span className="bg-gradient-to-r from-purple-300 via-fuchsia-200 to-indigo-200 bg-clip-text text-transparent">
        {displayedText}
      </span>
      <span
        aria-hidden="true"
        className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[0.12em] animate-pulse rounded-full bg-purple-300"
      />
    </p>
  );
}
