'use client';

import { useEffect } from 'react';

/**
 * Fallback scroll-hide helper ONLY when CSS `container-type: scroll-state` is unsupported
 * (per Modern Web Guidance `content-first-noise-reduction`).
 */
export function ScrollHideBridge() {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof CSS === 'undefined') return;
    if (CSS.supports('container-type', 'scroll-state')) return;
    const bar = document.querySelector<HTMLElement>('.site-top-bar');
    if (!bar) return;

    let lastY = window.scrollY;
    const onScroll = () => {
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const y = Math.max(0, Math.min(window.scrollY, maxScroll));
      if (y === lastY) return;
      bar.classList.toggle('is-hidden', y > lastY && y > bar.offsetHeight);
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return null;
}
