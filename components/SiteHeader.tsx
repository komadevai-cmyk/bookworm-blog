'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CATEGORIES, SITE_CONFIG } from '@/lib/site-config';
import { KohaiAvatar } from './KohaiAvatar';

interface SiteHeaderProps {
  basketballSlugs?: string[];
}

export function SiteHeader({ basketballSlugs = [] }: SiteHeaderProps) {
  const rawPathname = usePathname() || '';
  const pathname = rawPathname.replace(/^\/blog(?=\/|$)/, '') || '/';
  const slugSegment = pathname.replace(/^\/+|\/+$/g, '');
  const isBasketballArticle = slugSegment !== '' && !slugSegment.includes('/') && basketballSlugs.includes(slugSegment);
  const isBasketball =
    pathname === '/category/basketball' ||
    pathname.startsWith('/category/basketball/') ||
    isBasketballArticle;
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
      {/* Row 1: Geometric Architectural Masthead (high-contrast typography + isometric facets) */}
      <div
        className={
          isBasketball
            ? 'masthead-geo-dark border-b border-white/15 text-white'
            : 'masthead-geo-light border-b border-[#E2D8C8]'
        }
      >
        {/* Top razor-sharp accent hairline */}
        <div
          aria-hidden="true"
          className={
            isBasketball
              ? 'h-[3px] w-full bg-gradient-to-r from-[#F97316] via-[#FACC15] to-[#38BDF8]'
              : 'h-[3px] w-full bg-gradient-to-r from-[#7A5230] via-[#C3925E] to-[#7A5230]'
          }
        />

        {/* Decorative Geometric Flank Motifs (kept strictly outside the reading zone & low-contrast behind text) */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
          preserveAspectRatio="xMidYMid slice"
          viewBox="0 0 1440 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {isBasketball ? (
            <>
              {/* Left geometric speed facets */}
              <polygon points="0,0 138,0 82,120 0,120" fill="#F97316" fillOpacity="0.10" />
              <polygon points="62,0 112,0 56,120 6,120" fill="#FACC15" fillOpacity="0.06" />
              <line x1="146" y1="0" x2="90" y2="120" stroke="#F97316" strokeOpacity="0.32" strokeWidth="1.2" />
              {/* Center-right subtle geometric arcs & court diamond */}
              <circle cx="960" cy="60" r="88" stroke="#38BDF8" strokeOpacity="0.16" strokeWidth="1.2" />
              <circle cx="960" cy="60" r="46" stroke="#F97316" strokeOpacity="0.18" strokeWidth="1.2" strokeDasharray="5 5" />
              <polygon points="1160,-10 1280,60 1160,130 1040,60" stroke="#FFFFFF" strokeOpacity="0.09" strokeWidth="1.2" />
              {/* Far-right angled orange-gold prism */}
              <polygon points="1310,0 1440,0 1440,120 1255,120" fill="#F97316" fillOpacity="0.12" />
              <polygon points="1360,0 1440,0 1440,80" fill="#38BDF8" fillOpacity="0.10" />
              <line x1="1298" y1="0" x2="1243" y2="120" stroke="#FB923C" strokeOpacity="0.35" strokeWidth="1.2" />
            </>
          ) : (
            <>
              {/* Left Bauhaus warm architectural facets */}
              <polygon points="0,0 148,0 92,120 0,120" fill="#9A6B42" fillOpacity="0.11" />
              <polygon points="56,0 114,0 58,120 0,120" fill="#C69766" fillOpacity="0.09" />
              <line x1="158" y1="0" x2="102" y2="120" stroke="#9A6B42" strokeOpacity="0.28" strokeWidth="1.2" />
              {/* Right-side mid-field compass circles & rotated rhombuses */}
              <circle cx="920" cy="64" r="96" stroke="#9A6B42" strokeOpacity="0.16" strokeWidth="1.2" />
              <circle cx="920" cy="64" r="54" stroke="#9A6B42" strokeOpacity="0.14" strokeWidth="1.2" strokeDasharray="4 6" />
              <polygon points="1030,14 1076,60 1030,106 984,60" fill="#9A6B42" fillOpacity="0.06" stroke="#9A6B42" strokeOpacity="0.20" strokeWidth="1.1" />
              {/* Far-right geometric origami prism */}
              <polygon points="1290,0 1440,0 1440,120 1235,120" fill="#9A6B42" fillOpacity="0.11" />
              <polygon points="1345,0 1440,0 1440,86" fill="#7A5230" fillOpacity="0.09" />
              <polygon points="1235,120 1290,0 1345,120" fill="#D5B895" fillOpacity="0.14" />
              <line x1="1278" y1="0" x2="1223" y2="120" stroke="#9A6B42" strokeOpacity="0.30" strokeWidth="1.2" />
            </>
          )}
        </svg>

        <div className="relative z-10 mx-auto max-w-[1140px] px-4 sm:px-6 pt-4 pb-3.5 sm:pt-5 sm:pb-[18px] flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-3 sm:gap-3.5 min-w-0 group focus:outline-none"
          >
            <KohaiAvatar
              size={48}
              className={`w-10 h-10 sm:w-12 sm:h-12 shadow-sm ${
                isBasketball
                  ? 'border-[#F97316]/85 ring-2 ring-[#F97316]/25'
                  : 'border-[#C6A786] ring-2 ring-white/80'
              }`}
            />
            <div className="min-w-0">
              <p
                className={`hidden sm:block text-[10px] tracking-[0.22em] uppercase font-bold ${
                  isBasketball ? 'font-sport text-[#FB923C]' : 'text-[#7D522B]'
                }`}
              >
                {isBasketball ? 'HOOPPICK // NBA & BASKETBALL COURT' : 'BOOKWORM EDITORIAL JOURNAL'}
              </p>
              <div
                className={`text-[16px] sm:text-[1.48rem] font-bold tracking-[0.03em] transition-colors leading-snug ${
                  isBasketball
                    ? 'font-sans text-white group-hover:text-[#FB923C]'
                    : 'font-serif text-[#1F1B17] group-hover:text-[#7D522B]'
                }`}
              >
                {SITE_CONFIG.blogName}
              </div>
              <p
                className={`text-[11px] truncate font-medium ${
                  isBasketball ? 'text-slate-300' : 'text-[#5A5248]'
                }`}
              >
                {isBasketball
                  ? 'NBA観戦環境・バッシュ・ミニバス育成・正規品ギア特設ハブ'
                  : '名著・仕事術・バスケ・SEの雑談メモ'}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0 text-xs">
            <Link
              href="/about"
              className={`hidden md:inline-block font-medium transition-colors ${
                isBasketball
                  ? 'text-slate-200 hover:text-white'
                  : 'text-[#3F3933] hover:text-[#7D522B]'
              }`}
            >
              このブログについて
            </Link>
            <a
              href={`${SITE_CONFIG.siteOrigin}/jp`}
              className={`inline-flex items-center gap-1 rounded-full border px-3 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shadow-[0_1px_4px_rgba(0,0,0,0.06)] ${
                isBasketball
                  ? 'border-white/20 bg-[#0B1120]/85 text-slate-100 hover:border-[#F97316] hover:text-[#FB923C]'
                  : 'border-[#CBBFA9] bg-white/95 text-[#1F1B17] hover:border-[#7D522B] hover:text-[#7D522B]'
              }`}
            >
              <span className="hidden sm:inline">BookWorm</span>本館
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>

      {/* Zero-height sentinel marking the exact transition line into the unified slim header */}
      <div ref={sentinelRef} aria-hidden="true" className="h-px w-full -mt-px pointer-events-none" />

      {/* Row 2: Sticky Slim Bar — merges Cat Icon + Blog Name + Nav + 本館 into ONE slim 48px bar when scrolled */}
      <header
        data-compact={compact ? 'true' : 'false'}
        className={`sticky top-0 z-40 transition-shadow duration-200 ${
          isBasketball
            ? compact
              ? 'border-b border-white/10 bg-[#090D16]/95 backdrop-blur-md shadow-[0_6px_24px_rgba(0,0,0,0.45)]'
              : 'border-b border-white/10 bg-[#0D1322]/95 backdrop-blur-sm'
            : compact
            ? 'border-b border-[#E6E0D5] bg-[#FAF8F4]/95 backdrop-blur-md shadow-[0_2px_12px_rgba(36,32,28,0.06)]'
            : 'border-b border-[#E6E0D5] bg-white/95 backdrop-blur-sm'
        }`}
      >
        <div className="mx-auto max-w-[1180px] px-3 sm:px-5 h-12 flex items-center justify-between gap-2 sm:gap-3">
          {/* Merged Compact Brand */}
          <div
            aria-hidden={!compact}
            className={`shrink-0 overflow-hidden transition-all duration-200 motion-reduce:transition-none flex items-center ${
              compact
                ? `max-w-[205px] sm:max-w-[235px] opacity-100 translate-y-0 pr-2.5 border-r ${
                    isBasketball ? 'border-white/15' : 'border-[#E5DFD3]'
                  }`
                : 'max-w-0 opacity-0 -translate-y-1 pointer-events-none pr-0 border-r-0'
            }`}
          >
            <Link
              href="/"
              tabIndex={compact ? 0 : -1}
              className="flex items-center gap-2 whitespace-nowrap group"
            >
              <KohaiAvatar
                size={26}
                className={`w-6 h-6 sm:w-7 sm:h-7 border ${isBasketball ? 'border-[#F97316]/80' : ''}`}
              />
              <span
                className={`text-[12px] sm:text-[13px] font-bold transition-colors ${
                  isBasketball
                    ? 'font-sans text-white group-hover:text-[#FB923C]'
                    : 'font-serif text-[#24201C] group-hover:text-[#9A6B42]'
                }`}
              >
                {SITE_CONFIG.blogName}
              </span>
            </Link>
          </div>

          {/* Primary Horizontal Navigation */}
          <nav
            aria-label="グローバルナビゲーション"
            className={`min-w-0 flex-1 flex items-center gap-0.5 sm:gap-1 overflow-x-auto no-scrollbar text-[12px] ${
              compact ? 'sm:text-[12px]' : 'sm:text-[13px]'
            } ${isBasketball ? 'text-slate-300' : 'text-[#5A534A]'}`}
          >
            <Link
              href="/"
              className={`shrink-0 ${compact ? 'px-2 sm:px-2' : 'px-2.5 sm:px-3'} h-12 inline-flex items-center font-medium border-b-2 border-transparent transition-colors ${
                isBasketball
                  ? 'hover:text-white hover:border-[#F97316]'
                  : 'hover:text-[#24201C] hover:border-[#9A6B42]'
              }`}
            >
              すべて
            </Link>
            {catList.map((cat) => {
              const active =
                pathname === `/category/${cat.id}` ||
                (cat.id === 'basketball' && isBasketballArticle);
              return (
                <Link
                  key={cat.id}
                  href={`/category/${cat.id}`}
                  className={`shrink-0 ${compact ? 'px-2 sm:px-2' : 'px-2.5 sm:px-3'} h-12 inline-flex items-center font-medium border-b-2 transition-colors ${
                    isBasketball
                      ? active
                        ? 'text-[#FB923C] font-bold border-[#F97316]'
                        : 'border-transparent hover:text-white hover:border-[#F97316]/70'
                      : active
                      ? 'text-[#24201C] font-bold border-[#9A6B42]'
                      : 'border-transparent hover:text-[#24201C] hover:border-[#9A6B42]'
                  }`}
                >
                  {cat.shortName}
                </Link>
              );
            })}
            <Link
              href="/about"
              className={`shrink-0 ${compact ? 'px-2 sm:px-2' : 'px-2.5 sm:px-3'} h-12 inline-flex items-center font-medium border-b-2 border-transparent transition-colors ${
                isBasketball
                  ? 'hover:text-white hover:border-[#F97316]'
                  : 'hover:text-[#24201C] hover:border-[#9A6B42]'
              }`}
            >
              プロフィール
            </Link>
          </nav>

          {/* Compact BookWorm本館 Link */}
          <div
            aria-hidden={!compact}
            className={`hidden md:flex shrink-0 overflow-hidden transition-all duration-200 motion-reduce:transition-none ${
              compact ? 'max-w-[140px] opacity-100 translate-y-0' : 'max-w-0 opacity-0 -translate-y-1 pointer-events-none'
            }`}
          >
            <a
              href={`${SITE_CONFIG.siteOrigin}/jp`}
              tabIndex={compact ? 0 : -1}
              className={`whitespace-nowrap inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
                isBasketball
                  ? 'border-white/15 bg-white/5 text-slate-100 hover:border-[#F97316] hover:text-[#FB923C]'
                  : 'border-[#D8D0C2] bg-white text-[#24201C] hover:border-[#9A6B42] hover:text-[#9A6B42]'
              }`}
            >
              BookWorm本館 ↗
            </a>
          </div>
        </div>
      </header>
    </>
  );
}
