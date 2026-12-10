'use client';

import { useEffect, useRef } from 'react';
import { type TocItem } from '@/lib/posts';

interface StickyArticleTocProps {
  toc: TocItem[];
  theme?: 'editorial' | 'basketball';
}

export function StickyArticleToc({ toc, theme = 'editorial' }: StickyArticleTocProps) {
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const navEl = navRef.current;
    if (!navEl || toc.length < 2) return;

    const links = Array.from(navEl.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
    if (links.length === 0) return;

    const headings = toc
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (headings.length === 0) return;

    let activeId = headings[0].id;
    const applyActive = (id: string) => {
      activeId = id;
      links.forEach((link) => {
        const isActive = link.getAttribute('href') === `#${id}`;
        link.classList.toggle('target-current', isActive);
        link.setAttribute('aria-current', isActive ? 'true' : 'false');
      });
    };

    const computeActive = () => {
      const supportsNative =
        typeof CSS !== 'undefined' &&
        typeof CSS.supports === 'function' &&
        CSS.supports('scroll-target-group: auto');

      if (supportsNative) {
        try {
          const nativeCurrent = navEl.querySelector<HTMLAnchorElement>('a:target-current');
          const nativeHref = nativeCurrent?.getAttribute('href');
          if (nativeHref && nativeHref.startsWith('#')) {
            const nid = nativeHref.slice(1);
            if (nid !== activeId) applyActive(nid);
            return;
          }
        } catch {
          // Fall back to heading position tracking if selector unsupported
        }
      }

      const threshold = 130;
      let current = headings[0].id;
      for (const h of headings) {
        if (h.getBoundingClientRect().top <= threshold) {
          current = h.id;
        } else {
          break;
        }
      }
      if (current !== activeId) applyActive(current);
    };

    applyActive(headings[0].id);

    const observer = new IntersectionObserver(
      () => {
        computeActive();
      },
      { rootMargin: '-80px 0px -65% 0px', threshold: 0 }
    );
    headings.forEach((h) => observer.observe(h));

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        computeActive();
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('scrollend', computeActive, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('scrollend', computeActive);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [toc]);

  if (!toc || toc.length < 2) return null;

  const isBasketball = theme === 'basketball';

  return (
    <section
      aria-label="この記事の目次"
      className={
        isBasketball
          ? 'hidden lg:block sticky top-[4.25rem] max-h-[calc(100vh-5.5rem)] overflow-y-auto rounded-2xl border border-white/10 bg-[#111827] p-5 shadow-[0_10px_28px_rgba(0,0,0,0.38)]'
          : 'hidden lg:block sticky top-[4.25rem] max-h-[calc(100vh-5.5rem)] overflow-y-auto rounded-xl border border-[#E8E3D9] bg-white p-5 shadow-[0_6px_20px_rgba(36,32,28,0.06)]'
      }
    >
      {isBasketball ? (
        <h2 className="font-sport text-xs tracking-[0.16em] uppercase text-[#FB923C] font-bold mb-3 flex items-center gap-2">
          <span className="inline-block w-1 h-4 rounded-full bg-[#F97316]" />
          この記事の目次
        </h2>
      ) : (
        <h2 className="widget-heading">この記事の目次</h2>
      )}

      <nav
        ref={navRef}
        aria-label="記事内ナビゲーション"
        className={`bw-toc-scrollspy ${isBasketball ? 'bw-toc-dark' : 'bw-toc-light'}`}
      >
        <ol className="space-y-1 text-xs">
          {toc.map((item, idx) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={
                  isBasketball
                    ? 'flex items-start gap-2 rounded-md border-l-2 border-transparent px-2.5 py-1.5 leading-relaxed text-slate-300 hover:bg-white/[0.05] hover:text-[#FB923C] transition-colors'
                    : 'flex items-start gap-2 rounded-md border-l-2 border-transparent px-2.5 py-1.5 leading-relaxed text-[#5A534A] hover:bg-[#FAF7F1] hover:text-[#9A6B42] transition-colors'
                }
              >
                <span
                  aria-hidden="true"
                  className={
                    isBasketball
                      ? 'font-sport text-[11px] font-bold text-[#F97316]/80 shrink-0 pt-[1px]'
                      : 'font-serif text-[11px] font-semibold text-[#9A6B42]/75 shrink-0 pt-[1px]'
                  }
                >
                  {idx + 1}.
                </span>
                <span>{item.text}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </section>
  );
}
