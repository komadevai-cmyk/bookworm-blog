'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CATEGORIES, SITE_CONFIG } from '@/lib/site-config';
import { type HeaderCategoryMenuData, type SportSubGenre } from '@/lib/posts';
import { KohaiAvatar } from './KohaiAvatar';

interface SiteHeaderProps {
  basketballSlugs?: string[];
  menuData?: Record<string, HeaderCategoryMenuData>;
}

const BBALL_SUB_ACCENT: Record<SportSubGenre, { dot: string; badge: string; border: string }> = {
  watching: {
    dot: 'bg-sky-400',
    badge: 'text-sky-300 bg-sky-500/15 border-sky-400/30',
    border: 'hover:border-sky-400/60',
  },
  shoes: {
    dot: 'bg-[#F97316]',
    badge: 'text-[#FB923C] bg-[#F97316]/15 border-[#F97316]/35',
    border: 'hover:border-[#F97316]/70',
  },
  minibus: {
    dot: 'bg-emerald-400',
    badge: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30',
    border: 'hover:border-emerald-400/60',
  },
  goods: {
    dot: 'bg-amber-400',
    badge: 'text-amber-300 bg-amber-500/15 border-amber-400/30',
    border: 'hover:border-amber-400/60',
  },
};

export function SiteHeader({ basketballSlugs = [], menuData = {} }: SiteHeaderProps) {
  const rawPathname = usePathname() || '';
  const pathname = rawPathname.replace(/^\/blog(?=\/|$)/, '') || '/';
  const slugSegment = pathname.replace(/^\/+|\/+$/g, '');
  const isBasketballArticle =
    slugSegment !== '' && !slugSegment.includes('/') && basketballSlugs.includes(slugSegment);
  const isBasketball =
    pathname === '/category/basketball' ||
    pathname.startsWith('/category/basketball/') ||
    isBasketballArticle;
  const catList = Object.values(CATEGORIES);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const [compact, setCompact] = useState(false);
  const [openCatId, setOpenCatId] = useState<string | null>(null);

  const cancelCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    cancelCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenCatId(null);
      closeTimerRef.current = null;
    }, 140);
  }, [cancelCloseTimer]);

  const handleTriggerHover = useCallback(
    (catId: string, pointerType: string) => {
      if (pointerType === 'touch') return;
      if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) return;
      cancelCloseTimer();
      setOpenCatId(catId);
    },
    [cancelCloseTimer]
  );

  // Close dropdown immediately on navigation
  useEffect(() => {
    setOpenCatId(null);
  }, [pathname]);

  // Close on Escape key or click outside header
  useEffect(() => {
    if (!openCatId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenCatId(null);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenCatId(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [openCatId]);

  useEffect(() => {
    return () => cancelCloseTimer();
  }, [cancelCloseTimer]);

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

  const activeMenuCat = openCatId ? CATEGORIES[openCatId] : null;
  const activeMenuInfo = openCatId ? menuData[openCatId] : null;
  const isPanelDark = isBasketball || openCatId === 'basketball';

  const handleSelectBballGenre = (genre: 'all' | SportSubGenre) => {
    setOpenCatId(null);
    if (pathname === '/category/basketball' && typeof window !== 'undefined') {
      const nextUrl =
        genre === 'all' ? '/blog/category/basketball' : `/blog/category/basketball?genre=${genre}`;
      window.history.replaceState(null, '', nextUrl);
      window.dispatchEvent(new CustomEvent('bw:select-bball-genre', { detail: genre }));
    }
  };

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
              <polygon points="0,0 138,0 82,120 0,120" fill="#F97316" fillOpacity="0.10" />
              <polygon points="62,0 112,0 56,120 6,120" fill="#FACC15" fillOpacity="0.06" />
              <line x1="146" y1="0" x2="90" y2="120" stroke="#F97316" strokeOpacity="0.32" strokeWidth="1.2" />
              <circle cx="960" cy="60" r="88" stroke="#38BDF8" strokeOpacity="0.16" strokeWidth="1.2" />
              <circle cx="960" cy="60" r="46" stroke="#F97316" strokeOpacity="0.18" strokeWidth="1.2" strokeDasharray="5 5" />
              <polygon points="1160,-10 1280,60 1160,130 1040,60" stroke="#FFFFFF" strokeOpacity="0.09" strokeWidth="1.2" />
              <polygon points="1310,0 1440,0 1440,120 1255,120" fill="#F97316" fillOpacity="0.12" />
              <polygon points="1360,0 1440,0 1440,80" fill="#38BDF8" fillOpacity="0.10" />
              <line x1="1298" y1="0" x2="1243" y2="120" stroke="#FB923C" strokeOpacity="0.35" strokeWidth="1.2" />
            </>
          ) : (
            <>
              <polygon points="0,0 148,0 92,120 0,120" fill="#9A6B42" fillOpacity="0.11" />
              <polygon points="56,0 114,0 58,120 0,120" fill="#C69766" fillOpacity="0.09" />
              <line x1="158" y1="0" x2="102" y2="120" stroke="#9A6B42" strokeOpacity="0.28" strokeWidth="1.2" />
              <circle cx="920" cy="64" r="96" stroke="#9A6B42" strokeOpacity="0.16" strokeWidth="1.2" />
              <circle cx="920" cy="64" r="54" stroke="#9A6B42" strokeOpacity="0.14" strokeWidth="1.2" strokeDasharray="4 6" />
              <polygon points="1030,14 1076,60 1030,106 984,60" fill="#9A6B42" fillOpacity="0.06" stroke="#9A6B42" strokeOpacity="0.20" strokeWidth="1.1" />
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

      {/* Row 2: Sticky Slim Bar + Category Hover Mega-Dropdown Window */}
      <header
        ref={headerRef}
        data-compact={compact ? 'true' : 'false'}
        onPointerLeave={scheduleClose}
        onPointerEnter={cancelCloseTimer}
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
              aria-current={pathname === '/' ? 'page' : undefined}
              onPointerEnter={() => setOpenCatId(null)}
              className={`shrink-0 ${compact ? 'px-2 sm:px-2' : 'px-2.5 sm:px-3'} h-12 inline-flex items-center font-medium border-b-2 transition-colors ${
                pathname === '/'
                  ? isBasketball
                    ? 'text-[#FB923C] font-bold border-[#F97316]'
                    : 'text-[#24201C] font-bold border-[#9A6B42]'
                  : isBasketball
                  ? 'border-transparent hover:text-white hover:border-[#F97316]'
                  : 'border-transparent hover:text-[#24201C] hover:border-[#9A6B42]'
              }`}
            >
              すべて
            </Link>
            {catList.map((cat) => {
              const active =
                pathname === `/category/${cat.id}` ||
                (cat.id === 'basketball' && isBasketballArticle);
              const isPreviewing = openCatId === cat.id;
              return (
                <Link
                  key={cat.id}
                  href={`/category/${cat.id}`}
                  aria-current={active ? 'page' : undefined}
                  aria-expanded={isPreviewing ? 'true' : 'false'}
                  onPointerEnter={(e) => handleTriggerHover(cat.id, e.pointerType)}
                  onClick={() => setOpenCatId(null)}
                  className={`shrink-0 ${compact ? 'px-2 sm:px-2.5' : 'px-2.5 sm:px-3'} h-12 inline-flex items-center gap-1 font-medium border-b-2 transition-colors ${
                    isBasketball
                      ? active || isPreviewing
                        ? 'text-[#FB923C] font-bold border-[#F97316] bg-white/[0.04]'
                        : 'border-transparent hover:text-white hover:border-[#F97316]/70'
                      : active || isPreviewing
                      ? 'text-[#24201C] font-bold border-[#9A6B42] bg-[#FAF5EC]/70'
                      : 'border-transparent hover:text-[#24201C] hover:border-[#9A6B42]'
                  }`}
                >
                  <span>{cat.shortName}</span>
                  <span
                    aria-hidden="true"
                    className={`hidden md:inline-block text-[9px] leading-none transition-transform duration-150 ${
                      isPreviewing ? 'rotate-180 opacity-90' : 'opacity-45'
                    }`}
                  >
                    ▾
                  </span>
                </Link>
              );
            })}
            <Link
              href="/about"
              aria-current={pathname === '/about' ? 'page' : undefined}
              onPointerEnter={() => setOpenCatId(null)}
              className={`shrink-0 ${compact ? 'px-2 sm:px-2' : 'px-2.5 sm:px-3'} h-12 inline-flex items-center font-medium border-b-2 transition-colors ${
                pathname === '/about'
                  ? isBasketball
                    ? 'text-[#FB923C] font-bold border-[#F97316]'
                    : 'text-[#24201C] font-bold border-[#9A6B42]'
                  : isBasketball
                  ? 'border-transparent hover:text-white hover:border-[#F97316]'
                  : 'border-transparent hover:text-[#24201C] hover:border-[#9A6B42]'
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

        {/* Category Hover Dropdown Window (rendered outside overflow-x-auto nav so it never clips) */}
        {openCatId && activeMenuCat && activeMenuInfo ? (
          <div
            data-testid="header-category-dropdown"
            onPointerEnter={cancelCloseTimer}
            onPointerLeave={scheduleClose}
            className="hidden md:block absolute left-0 right-0 top-full z-50 pt-1.5 px-4"
          >
            <div
              className={`bw-mega-panel mx-auto max-w-[1140px] rounded-2xl border p-5 sm:p-6 ${
                isPanelDark
                  ? 'border-white/15 bg-[#0D1322]/98 text-slate-100 shadow-[0_22px_54px_rgba(0,0,0,0.65)] backdrop-blur-xl'
                  : 'border-[#E5DEC9] bg-white/98 text-[#24201C] shadow-[0_20px_48px_rgba(36,32,28,0.14)] backdrop-blur-xl'
              }`}
            >
              {openCatId === 'basketball' && activeMenuInfo.subGenres ? (
                /* Sporty Dark Arena Mega-Window for Basketball & NBA */
                <div>
                  <div className="flex items-center justify-between gap-4 pb-3.5 border-b border-white/10">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-block w-1.5 h-5 rounded-full bg-[#F97316]" />
                      <p className="font-sport text-xs tracking-[0.16em] uppercase text-[#FB923C] font-bold">
                        HOOPPICK // バスケ・NBA サブジャンル
                      </p>
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-slate-200">
                        全{activeMenuInfo.totalCount}本
                      </span>
                    </div>
                    <Link
                      href="/category/basketball"
                      onClick={() => handleSelectBballGenre('all')}
                      className="inline-flex items-center gap-1 rounded-full bg-[#F97316] px-3.5 py-1 text-xs font-extrabold text-[#0B1120] hover:bg-[#FB923C] transition-colors"
                    >
                      バスケ・NBAハブをすべて見る →
                    </Link>
                  </div>

                  {/* 4 Sub-Genre Quick-Jump Cards */}
                  <div className="mt-4 grid grid-cols-4 gap-3">
                    {activeMenuInfo.subGenres.map((sg) => {
                      const st = BBALL_SUB_ACCENT[sg.id];
                      return (
                        <Link
                          key={sg.id}
                          href={`/category/basketball?genre=${sg.id}`}
                          onClick={() => handleSelectBballGenre(sg.id)}
                          className={`group rounded-xl border border-white/10 bg-[#131B2E] p-3.5 transition-all hover:bg-[#18233B] ${st.border}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5 text-[13px] font-extrabold text-white group-hover:text-[#FB923C] transition-colors">
                              <span className={`inline-block w-2 h-2 rounded-full ${st.dot}`} />
                              {sg.label}
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${st.badge}`}
                            >
                              {sg.count}
                            </span>
                          </div>
                          <p className="mt-1.5 text-[11px] text-slate-400 leading-relaxed">
                            {sg.desc}
                          </p>
                        </Link>
                      );
                    })}
                  </div>

                  {/* 3 Featured Basketball Articles */}
                  {activeMenuInfo.featuredPosts.length > 0 ? (
                    <div className="mt-4 pt-4 border-t border-white/10">
                      <p className="text-[11px] font-bold tracking-[0.08em] text-slate-400 mb-2.5">
                        人気の注目ガイド
                      </p>
                      <div className="grid grid-cols-3 gap-3.5">
                        {activeMenuInfo.featuredPosts.map((post) => (
                          <Link
                            key={post.slug}
                            href={`/${post.slug}`}
                            onClick={() => setOpenCatId(null)}
                            className="group flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] p-2 hover:border-[#F97316]/50 hover:bg-white/[0.06] transition-colors"
                          >
                            <img
                              src={post.eyecatch}
                              alt=""
                              width={120}
                              height={68}
                              className="w-[92px] h-[52px] rounded-lg object-cover shrink-0 bg-[#0B1120]"
                            />
                            <div className="min-w-0 flex-1">
                              {post.subGenreLabel ? (
                                <span className="text-[10px] font-bold text-[#FB923C] block">
                                  {post.subGenreLabel}
                                </span>
                              ) : null}
                              <p className="text-xs font-bold leading-snug text-slate-100 group-hover:text-[#FB923C] transition-colors line-clamp-2">
                                {post.title}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : (
                /* Editorial Mega-Window for Book / Work / Pillar / Zatsudan Categories */
                <div className="grid grid-cols-12 gap-6 items-start">
                  <div className="col-span-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-block w-1.5 h-5 rounded-full"
                          style={{ backgroundColor: activeMenuCat.accent }}
                        />
                        <p
                          className={`text-[10px] tracking-[0.18em] uppercase font-bold ${
                            isPanelDark ? 'text-[#FB923C]' : 'text-[#9A6B42]'
                          }`}
                        >
                          CATEGORY MENU
                        </p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            isPanelDark
                              ? 'bg-white/10 text-slate-200'
                              : 'bg-[#FAF5EC] text-[#7A5230] border border-[#E6D7BE]'
                          }`}
                        >
                          {activeMenuInfo.totalCount}本
                        </span>
                      </div>
                      <h3
                        className={`mt-2 font-serif text-lg font-bold ${
                          isPanelDark ? 'text-white' : 'text-[#24201C]'
                        }`}
                      >
                        {activeMenuCat.name}
                      </h3>
                      <p
                        className={`mt-1.5 text-xs leading-relaxed ${
                          isPanelDark ? 'text-slate-300' : 'text-[#5A534A]'
                        }`}
                      >
                        {activeMenuCat.description}
                      </p>

                      {activeMenuInfo.topTags.length > 0 ? (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {activeMenuInfo.topTags.slice(0, 4).map((t) => (
                            <span
                              key={t}
                              className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${
                                isPanelDark
                                  ? 'border border-white/15 bg-white/[0.05] text-slate-300'
                                  : 'border border-[#E6E0D5] bg-[#FAF8F4] text-[#5A534A]'
                              }`}
                            >
                              #{t}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    <div className="mt-4">
                      <Link
                        href={`/category/${activeMenuCat.id}`}
                        onClick={() => setOpenCatId(null)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                          isPanelDark
                            ? 'bg-[#F97316] text-[#0B1120] hover:bg-[#FB923C]'
                            : 'bg-[#24201C] text-[#FAF8F4] hover:bg-[#9A6B42]'
                        }`}
                      >
                        「{activeMenuCat.shortName}」をすべて見る →
                      </Link>
                    </div>
                  </div>

                  <div className="col-span-8">
                    {activeMenuInfo.featuredPosts.length > 0 ? (
                      <>
                        <p
                          className={`text-[11px] font-bold tracking-[0.06em] mb-2.5 ${
                            isPanelDark ? 'text-slate-400' : 'text-[#8A8176]'
                          }`}
                        >
                          このカテゴリの記事
                        </p>
                        <div className="grid grid-cols-3 gap-3.5">
                          {activeMenuInfo.featuredPosts.map((post) => (
                            <Link
                              key={post.slug}
                              href={`/${post.slug}`}
                              onClick={() => setOpenCatId(null)}
                              className={`group flex flex-col overflow-hidden rounded-xl border transition-all ${
                                isPanelDark
                                  ? 'border-white/10 bg-[#131B2E] hover:border-[#F97316]/60'
                                  : 'border-[#EAE4D9] bg-[#FCFBF8] hover:border-[#9A6B42]/60 hover:shadow-sm'
                              }`}
                            >
                              <div className="aspect-[16/9] w-full overflow-hidden bg-[#ECE7DD]">
                                <img
                                  src={post.eyecatch}
                                  alt=""
                                  width={240}
                                  height={135}
                                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                                />
                              </div>
                              <div className="p-2.5">
                                <p
                                  className={`text-xs font-bold leading-snug line-clamp-2 transition-colors ${
                                    isPanelDark
                                      ? 'text-slate-100 group-hover:text-[#FB923C]'
                                      : 'text-[#24201C] group-hover:text-[#9A6B42]'
                                  }`}
                                >
                                  {post.title}
                                </p>
                                <p
                                  className={`mt-1 text-[10.5px] truncate ${
                                    isPanelDark ? 'text-slate-400' : 'text-[#8A8176]'
                                  }`}
                                >
                                  {post.bookTitle}
                                </p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div
                        className={`rounded-xl border p-6 text-center text-xs ${
                          isPanelDark
                            ? 'border-white/10 bg-white/[0.03] text-slate-400'
                            : 'border-[#EAE4D9] bg-[#FAF8F4] text-[#6E665C]'
                        }`}
                      >
                        「{activeMenuCat.name}」の記事は順次公開予定です。
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </header>
    </>
  );
}
