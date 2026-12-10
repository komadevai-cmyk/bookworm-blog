'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { CATEGORIES, SITE_CONFIG } from '@/lib/site-config';
import { KohaiAvatar } from './KohaiAvatar';

export function SiteHeader() {
  const catList = Object.values(CATEGORIES);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setCompact(!entry.isIntersecting);
      },
      { threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <>
      {/* Row 1: Airy Editorial Masthead (scrolls away naturally with ZERO layout jitter) */}
      <div className="bg-[#FAF8F4] border-b border-[#ECE7DD]">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6 pt-3.5 pb-3 sm:pt-5 sm:pb-4 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-3 sm:gap-3.5 min-w-0 group focus:outline-none"
          >
            <KohaiAvatar size={46} className="w-10 h-10 sm:w-12 sm:h-12" />
            <div className="min-w-0">
              <p className="hidden sm:block text-[10px] tracking-[0.22em] uppercase text-[#9A6B42] font-semibold">
                BOOKWORM EDITORIAL JOURNAL
              </p>
              <div className="font-serif text-[16px] sm:text-[1.45rem] font-bold tracking-[0.03em] text-[#24201C] group-hover:text-[#9A6B42] transition-colors leading-snug">
                {SITE_CONFIG.blogName}
              </div>
              <p className="text-[11px] text-[#8A8176] truncate">
                名著と一次研究から、明日の仕事をすこし軽くする読書録
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-3 sm:gap-5 shrink-0 text-xs">
            <Link
              href="/about"
              className="hidden md:inline-block text-[#5A534A] hover:text-[#24201C] transition-colors"
            >
              このブログについて
            </Link>
            <a
              href={`${SITE_CONFIG.siteOrigin}/jp`}
              className="inline-flex items-center gap-1 rounded-full border border-[#D8D0C2] bg-white px-3 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-medium text-[#24201C] hover:border-[#9A6B42] hover:text-[#9A6B42] transition-colors whitespace-nowrap"
            >
              <span className="hidden sm:inline">BookWorm</span>本館
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>

      {/* Zero-height sentinel marking the exact transition line into the unified slim header */}
      <div ref={sentinelRef} aria-hidden="true" className="h-px w-full -mt-px pointer-events-none" />

      {/* Row 2: Sticky Slim Bar — seamlessly merges Cat Icon + Blog Name + Nav + 本館 into ONE slim ~48px bar when scrolled */}
      <header
        data-compact={compact ? 'true' : 'false'}
        className={`sticky top-0 z-40 border-b border-[#E6E0D5] transition-shadow duration-200 ${
          compact
            ? 'bg-[#FAF8F4]/95 backdrop-blur-md shadow-[0_2px_12px_rgba(36,32,28,0.06)]'
            : 'bg-white/95 backdrop-blur-sm'
        }`}
      >
        <div className="mx-auto max-w-[1140px] px-3 sm:px-6 h-12 flex items-center justify-between gap-2 sm:gap-4">
          {/* Merged Compact Brand (glides smoothly into this bar as Row 1 scrolls past) */}
          <div
            aria-hidden={!compact}
            className={`shrink-0 overflow-hidden transition-all duration-200 motion-reduce:transition-none flex items-center ${
              compact
                ? 'max-w-[212px] sm:max-w-[260px] opacity-100 translate-y-0 pr-2.5 border-r border-[#E5DFD3]'
                : 'max-w-0 opacity-0 -translate-y-1 pointer-events-none pr-0 border-r-0'
            }`}
          >
            <Link
              href="/"
              tabIndex={compact ? 0 : -1}
              className="flex items-center gap-2 whitespace-nowrap group"
            >
              <KohaiAvatar size={28} className="w-7 h-7 border" />
              <span className="font-serif text-[12px] sm:text-[14px] font-bold text-[#24201C] group-hover:text-[#9A6B42] transition-colors">
                {SITE_CONFIG.blogName}
              </span>
            </Link>
          </div>

          {/* Primary Horizontal Navigation */}
          <nav
            aria-label="グローバルナビゲーション"
            className="min-w-0 flex-1 flex items-center gap-0.5 sm:gap-1.5 overflow-x-auto no-scrollbar text-[12px] sm:text-[13px] text-[#5A534A]"
          >
            <Link
              href="/"
              className="shrink-0 px-2.5 sm:px-3 h-12 inline-flex items-center font-medium hover:text-[#24201C] border-b-2 border-transparent hover:border-[#9A6B42] transition-colors"
            >
              すべて
            </Link>
            {catList.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.id}`}
                className="shrink-0 px-2.5 sm:px-3 h-12 inline-flex items-center font-medium hover:text-[#24201C] border-b-2 border-transparent hover:border-[#9A6B42] transition-colors"
              >
                {cat.shortName}
              </Link>
            ))}
            <Link
              href="/about"
              className="shrink-0 px-2.5 sm:px-3 h-12 inline-flex items-center font-medium hover:text-[#24201C] border-b-2 border-transparent hover:border-[#9A6B42] transition-colors"
            >
              プロフィール
            </Link>
          </nav>

          {/* Compact BookWorm本館 Link (glides in on the right on desktop when scrolled) */}
          <div
            aria-hidden={!compact}
            className={`hidden md:flex shrink-0 overflow-hidden transition-all duration-200 motion-reduce:transition-none ${
              compact ? 'max-w-[140px] opacity-100 translate-y-0' : 'max-w-0 opacity-0 -translate-y-1 pointer-events-none'
            }`}
          >
            <a
              href={`${SITE_CONFIG.siteOrigin}/jp`}
              tabIndex={compact ? 0 : -1}
              className="whitespace-nowrap inline-flex items-center gap-1 rounded-full border border-[#D8D0C2] bg-white px-3 py-1 text-[11px] font-medium text-[#24201C] hover:border-[#9A6B42] hover:text-[#9A6B42] transition-colors"
            >
              BookWorm本館 ↗
            </a>
          </div>
        </div>
      </header>
    </>
  );
}
