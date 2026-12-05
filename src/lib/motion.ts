'use client';

// Small in-house replacements for an animation library: animations run when their section is reached.

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

const RM = '(prefers-reduced-motion: reduce)';

/** True when the visitor asked the system for less motion. */
export function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(RM);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => window.matchMedia(RM).matches,
    () => false,
  );
}

/** Becomes true (once) when the element first scrolls into view. */
export function useInView<T extends Element>(amount = 0.3) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect(); }
    }, { threshold: amount });
    io.observe(el);
    return () => io.disconnect();
  }, [amount]);
  return [ref, seen] as const;
}

/**
 * Calls onProgress with 0..1 while the page scrolls.
 * With a target: progress through a tall (sticky) section, from its top reaching the viewport top
 * until its bottom reaches the viewport bottom. Without one: progress through the whole page.
 */
export function useScrollProgress(onProgress: (p: number) => void, target?: React.RefObject<HTMLElement | null>) {
  const cb = useRef(onProgress);
  useEffect(() => { cb.current = onProgress; });
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      let p: number;
      if (target) {
        const el = target.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const span = r.height - window.innerHeight;
        p = span > 0 ? -r.top / span : 0;
      } else {
        const span = document.documentElement.scrollHeight - window.innerHeight;
        p = span > 0 ? window.scrollY / span : 0;
      }
      cb.current(Math.min(1, Math.max(0, p)));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [target]);
}
