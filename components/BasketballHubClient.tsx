'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { type SportSubGenre } from '@/lib/posts';
import { KohaiAvatar } from './KohaiAvatar';
import { YouTubeShowcaseSection } from './YouTubeShowcaseSection';

export type { SportSubGenre };

const VALID_GENRES = new Set(['all', 'watching', 'shoes', 'minibus', 'goods']);

function GenreQuerySync({ onSelect }: { onSelect: (g: 'all' | SportSubGenre, shouldScroll: boolean) => void }) {
  const searchParams = useSearchParams();
  const genreParam = searchParams.get('genre');

  useEffect(() => {
    if (genreParam && VALID_GENRES.has(genreParam)) {
      onSelect(genreParam as 'all' | SportSubGenre, genreParam !== 'all');
    }
  }, [genreParam, onSelect]);

  return null;
}

export interface BasketballCardItem {
  slug: string;
  title: string;
  description: string;
  topicShort: string;
  subGenre: SportSubGenre;
  subGenreLabel: string;
  publishedAt: string;
  publishedLabel: string;
  readingMinutes: number;
  eyecatch: string;
  eyecatchAlt: string;
  tags: string[];
}

interface BasketballHubClientProps {
  posts: BasketballCardItem[];
}

const SUB_TABS: { id: 'all' | SportSubGenre; label: string; en: string }[] = [
  { id: 'all', label: 'すべて', en: 'ALL' },
  { id: 'watching', label: '観戦環境・配信', en: 'WATCHING' },
  { id: 'shoes', label: 'バッシュ・ギア', en: 'SHOES & GEAR' },
  { id: 'minibus', label: 'ミニバス育成', en: 'MINIBUS' },
  { id: 'goods', label: 'ユニフォーム・グッズ', en: 'GOODS' },
];

const BADGE_STYLES: Record<SportSubGenre, { bg: string; text: string; border: string; label: string }> = {
  watching: {
    bg: 'bg-sky-500/15',
    text: 'text-sky-300',
    border: 'border-sky-400/30',
    label: 'WATCHING',
  },
  shoes: {
    bg: 'bg-orange-500/15',
    text: 'text-orange-300',
    border: 'border-orange-400/30',
    label: 'SHOES & GEAR',
  },
  minibus: {
    bg: 'bg-emerald-500/15',
    text: 'text-emerald-300',
    border: 'border-emerald-400/30',
    label: 'MINIBUS',
  },
  goods: {
    bg: 'bg-amber-500/15',
    text: 'text-amber-300',
    border: 'border-amber-400/30',
    label: 'JERSEY & GOODS',
  },
};

export function BasketballHubClient({ posts }: BasketballHubClientProps) {
  const [activeTab, setActiveTab] = useState<'all' | SportSubGenre>('all');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(60);

  const selectGenre = useCallback((g: 'all' | SportSubGenre, shouldScroll: boolean) => {
    setActiveTab(g);
    if (shouldScroll) {
      window.setTimeout(() => {
        const anchor = document.getElementById('hub-filter-bar');
        if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }, []);

  // Sync when already on /category/basketball and user clicks header sub-genre link
  useEffect(() => {
    const onCustomGenre = (ev: Event) => {
      const detail = (ev as CustomEvent<string>).detail;
      if (detail && VALID_GENRES.has(detail)) {
        selectGenre(detail as 'all' | SportSubGenre, detail !== 'all');
      }
    };
    window.addEventListener('bw:select-bball-genre', onCustomGenre);
    return () => {
      window.removeEventListener('bw:select-bball-genre', onCustomGenre);
    };
  }, [selectGenre]);

  const bySlug = useMemo(() => new Map(posts.map((p) => [p.slug, p])), [posts]);
  const spotlightPost = bySlug.get('nba-how-to-watch-japan-guide') || posts[0] || null;
  const sidePicks = useMemo(() => {
    const slugs = ['basketball-backpack-cager-asics', 'outdoor-basketball-jordan-luka-77-pf'];
    const found = slugs
      .map((s) => bySlug.get(s))
      .filter((p): p is BasketballCardItem => Boolean(p && p.slug !== spotlightPost?.slug));
    for (const p of posts) {
      if (found.length >= 2) break;
      if (p.slug !== spotlightPost?.slug && !found.some((x) => x.slug === p.slug)) {
        found.push(p);
      }
    }
    return found;
  }, [bySlug, posts, spotlightPost]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: posts.length, watching: 0, shoes: 0, minibus: 0, goods: 0 };
    for (const p of posts) map[p.subGenre] = (map[p.subGenre] || 0) + 1;
    return map;
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (activeTab !== 'all' && p.subGenre !== activeTab) return false;
      if (!q) return true;
      const hay = `${p.title} ${p.topicShort} ${p.description} ${p.tags.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [posts, activeTab, query]);

  const displayed = activeTab === 'all' && !query.trim() ? filtered.slice(0, visibleCount) : filtered;
  const hasMore = activeTab === 'all' && !query.trim() && filtered.length > visibleCount;

  return (
    <div className="relative bg-[#0B1120] text-slate-100 overflow-x-clip">
      <Suspense fallback={null}>
        <GenreQuerySync onSelect={selectGenre} />
      </Suspense>
      {/* Subtle Arena Spotlight + Half-Court Architectural Blueprint Lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] overflow-hidden"
      >
        <div className="absolute -top-32 right-[-10%] w-[620px] h-[620px] rounded-full bg-[#F97316]/14 blur-[120px]" />
        <div className="absolute top-16 left-[-8%] w-[460px] h-[460px] rounded-full bg-sky-500/10 blur-[120px]" />
        <svg
          className="absolute right-0 top-0 h-full w-[760px] text-white/[0.045]"
          viewBox="0 0 760 560"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="620" cy="240" r="240" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="620" cy="240" r="88" stroke="currentColor" strokeWidth="1.5" />
          <line x1="0" y1="240" x2="760" y2="240" stroke="currentColor" strokeWidth="1.2" strokeDasharray="6 8" />
          <rect x="440" y="130" width="320" height="220" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </div>

      <div className="relative mx-auto max-w-[1180px] px-4 sm:px-6 pt-6 pb-16 sm:pt-9 sm:pb-20">
        {/* Top Breadcrumb + Live SNS Chips */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <nav aria-label="パンくずリスト" className="text-xs text-slate-400 flex items-center gap-1.5">
            <Link href="/" className="hover:text-[#FB923C] transition-colors">
              ホーム
            </Link>
            <span className="text-slate-600">/</span>
            <span className="text-slate-100 font-semibold">バスケ・NBA</span>
          </nav>

          <div className="flex items-center gap-2 text-[11px]">
            <a
              href="https://x.com/HOOPPICK_com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-semibold text-slate-200 hover:border-[#F97316] hover:text-[#FB923C] transition-colors"
            >
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#F97316]" />
              X @HOOPPICK_com ↗
            </a>
            <a
              href="https://www.youtube.com/@HoopPick-com"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-semibold text-slate-200 hover:border-[#F97316] hover:text-[#FB923C] transition-colors"
            >
              YouTube ↗
            </a>
          </div>
        </div>

        {/* Sporty Editorial Masthead Banner */}
        <header className="mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#F97316]/35 bg-[#F97316]/12 px-3 py-1 mb-3">
            <span className="inline-block w-2 h-2 rounded-full bg-[#F97316]" />
            <span className="font-sport text-[11px] tracking-[0.2em] text-[#FB923C] uppercase">
              HOOPPICK // BASKETBALL &amp; NBA HUB
            </span>
            <span className="text-[11px] text-slate-300 font-semibold border-l border-white/15 pl-2">
              全{posts.length}本
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-[1.22]">
            NBAもバスケも、
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FB923C] via-[#F97316] to-[#FACC15]">
              いいモノ選び
            </span>
            で10倍熱くなる。
          </h1>
          <p className="mt-2.5 max-w-2xl text-xs sm:text-sm text-slate-300 leading-relaxed">
            大画面のNBA観戦環境・屋外＆屋内バッシュ・ミニバス育成ギア・正規品ユニフォームまで、
            スペック表だけでは分からない「失敗しない選び方」だけをまとめた特設ハブです。
          </p>
        </header>

        {/* Asymmetric Sporty Hero Bento (12-Col, Completely Different from Book Blog!) */}
        {spotlightPost ? (
          <section aria-label="注目のバスケ・NBA特集" className="mb-10 sm:mb-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* Left 7-Col Lead Spotlight */}
              <article className="sport-card lg:col-span-7 group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111827] hover:border-[#F97316]/60 shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-all">
                <div className="aspect-[16/9] w-full overflow-hidden bg-[#0F172A]">
                  <img
                    src={spotlightPost.eyecatch}
                    alt={spotlightPost.eyecatchAlt}
                    width={1200}
                    height={675}
                    fetchPriority="high"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                      <span className="font-sport tracking-[0.14em] text-[10px] uppercase rounded bg-[#F97316] text-[#0B1120] font-bold px-2 py-0.5">
                        SPOTLIGHT PICK
                      </span>
                      <span className="font-sport tracking-[0.12em] uppercase text-[#FB923C] font-bold">
                        {BADGE_STYLES[spotlightPost.subGenre].label}
                      </span>
                      <span>•</span>
                      <time dateTime={spotlightPost.publishedAt}>{spotlightPost.publishedLabel}</time>
                      <span>• 約{spotlightPost.readingMinutes}分</span>
                    </div>
                    <h2 className="mt-2 text-lg sm:text-xl font-extrabold leading-[1.4] text-white group-hover:text-[#FB923C] transition-colors">
                      <Link href={`/${spotlightPost.slug}`} className="card-link">
                        {spotlightPost.title}
                      </Link>
                    </h2>
                    <p className="mt-2 text-xs sm:text-sm text-slate-400 leading-relaxed line-clamp-2">
                      {spotlightPost.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3.5 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-medium">{spotlightPost.topicShort}</span>
                    <span className="font-sport tracking-[0.14em] uppercase text-[#FB923C] font-bold">
                      READ GUIDE →
                    </span>
                  </div>
                </div>
              </article>

              {/* Right 5-Col Two Stacked Athletic Gear Picks */}
              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
                {sidePicks.map((pick, idx) => {
                  const st = BADGE_STYLES[pick.subGenre];
                  return (
                    <article
                      key={pick.slug}
                      className="sport-card group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111827] hover:border-[#F97316]/60 shadow-[0_8px_28px_rgba(0,0,0,0.35)] transition-all"
                    >
                      <div className="aspect-[16/9] w-full overflow-hidden bg-[#0F172A]">
                        <img
                          src={pick.eyecatch}
                          alt={pick.eyecatchAlt}
                          width={1200}
                          height={675}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-2 text-[11px] text-slate-400">
                            <span className="font-sport tracking-[0.12em] text-[10px] uppercase rounded border border-[#F97316]/40 bg-[#F97316]/15 text-[#FB923C] px-1.5 py-0.5 font-bold">
                              PICK 0{idx + 2}
                            </span>
                            <span className={`font-sport tracking-[0.1em] font-bold ${st.text}`}>
                              {st.label}
                            </span>
                            <span>•</span>
                            <time dateTime={pick.publishedAt}>{pick.publishedLabel}</time>
                          </div>
                          <h3 className="mt-1.5 text-[14.5px] font-bold leading-[1.45] text-white group-hover:text-[#FB923C] transition-colors line-clamp-2">
                            <Link href={`/${pick.slug}`} className="card-link">
                              {pick.title}
                            </Link>
                          </h3>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        ) : null}

        {/* Sporty Dark Arena YouTube Shorts Showcase */}
        <YouTubeShowcaseSection variant="dark" />

        {/* Interactive Sporty Sub-Topic Filter Bar + Dark Glass Search */}
        <section id="hub-filter-bar" aria-label="バスケ記事の絞り込みと一覧" className="scroll-mt-20">
          <div className="mb-7 rounded-2xl border border-white/10 bg-[#111827]/90 p-3 sm:p-3.5 backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="バスケ・NBAサブジャンル"
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 md:pb-0"
            >
              {SUB_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setVisibleCount(15);
                    }}
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-[#F97316] text-[#0B1120] shadow-[0_4px_14px_rgba(249,115,22,0.35)]'
                        : 'bg-white/[0.04] text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`font-sport text-[11px] px-1.5 py-0.2 rounded-full ${
                        isActive ? 'bg-[#0B1120]/20 text-[#0B1120]' : 'bg-white/10 text-slate-400'
                      }`}
                    >
                      {counts[tab.id] || 0}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative md:w-72 shrink-0">
              <label htmlFor="bball-search" className="sr-only">
                バスケ・NBA記事を検索
              </label>
              <input
                id="bball-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="バッシュ・プロジェクター・八村..."
                className="w-full rounded-xl border border-white/15 bg-[#0B1120] pl-3.5 pr-9 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#F97316] focus:outline-none transition-colors"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"
              >
                🔍
              </span>
            </div>
          </div>

          {/* Section Count Header */}
          <div className="mb-5 flex items-baseline justify-between">
            <div className="flex items-center gap-2.5">
              <span className="inline-block w-1 h-5 rounded-full bg-[#F97316]" />
              <h2 className="font-sport text-lg sm:text-xl tracking-[0.06em] uppercase text-white">
                {SUB_TABS.find((t) => t.id === activeTab)?.en || 'ALL'} GEAR &amp; GUIDES
              </h2>
            </div>
            <span className="text-xs text-slate-400">
              {filtered.length} 件ヒット
            </span>
          </div>

          {/* 3-Column Full-Width Sporty Showcase Grid */}
          {displayed.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayed.map((post) => {
                const st = BADGE_STYLES[post.subGenre];
                return (
                  <article
                    key={post.slug}
                    className="sport-card group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111827] hover:border-[#F97316]/55 hover:-translate-y-0.5 shadow-[0_6px_24px_rgba(0,0,0,0.3)] transition-all duration-200"
                  >
                    <div className="aspect-[16/9] w-full overflow-hidden bg-[#0F172A] border-b border-white/5">
                      <img
                        src={post.eyecatch}
                        alt={post.eyecatchAlt}
                        width={1200}
                        height={675}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 font-sport text-[10px] tracking-[0.1em] uppercase font-bold ${st.bg} ${st.text} ${st.border}`}
                          >
                            {post.subGenreLabel}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            約{post.readingMinutes}分
                          </span>
                        </div>

                        <h3 className="mt-2.5 text-[15px] font-bold leading-[1.48] text-slate-50 group-hover:text-[#FB923C] transition-colors line-clamp-2">
                          <Link href={`/${post.slug}`} className="card-link">
                            {post.title}
                          </Link>
                        </h3>

                        <p className="mt-2 text-xs leading-relaxed text-slate-400 line-clamp-2">
                          {post.description}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-white/[0.07] flex items-center justify-between text-[11px] text-slate-400">
                        <span className="truncate font-medium text-slate-300">
                          {post.topicShort}
                        </span>
                        <time dateTime={post.publishedAt} className="shrink-0 ml-2">
                          {post.publishedLabel}
                        </time>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-[#111827] p-10 text-center">
              <p className="text-sm text-slate-300">
                「{query}」に一致するバスケ・NBA記事が見つかりませんでした。
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveTab('all');
                }}
                className="mt-4 inline-flex items-center rounded-full bg-[#F97316] px-4 py-1.5 text-xs font-bold text-[#0B1120] hover:bg-[#FB923C] transition-colors"
              >
                絞り込みをリセット
              </button>
            </div>
          )}

          {hasMore ? (
            <div className="mt-9 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + 15)}
                className="inline-flex items-center gap-2 rounded-full border border-[#F97316]/60 bg-[#F97316]/12 px-7 py-3 text-xs sm:text-sm font-bold text-[#FB923C] hover:bg-[#F97316] hover:text-[#0B1120] transition-all"
              >
                さらにバスケ記事を見る（残り {filtered.length - visibleCount} 件）
                <span aria-hidden="true">↓</span>
              </button>
            </div>
          ) : null}
        </section>

        {/* Bottom Sporty Community & Book Blog Bridge Strip */}
        <section className="mt-14 rounded-2xl border border-[#F97316]/25 bg-gradient-to-r from-[#131B2E] via-[#171F33] to-[#231819] p-5 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <KohaiAvatar size={62} className="border-[#F97316]/80 ring-2 ring-[#F97316]/25" />
            <div>
              <p className="font-sport text-[11px] tracking-[0.18em] uppercase text-[#FB923C] font-bold">
                HOOPPICK × 不細工ハーフ後輩
              </p>
              <p className="mt-0.5 text-sm sm:text-base font-bold text-white">
                NBAトリビア10選＆ショート動画も毎日発信中
              </p>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                普段はSEの仕事術・名著メモも書いています。XやYouTubeで気になったギアを深掘りしています。
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href="https://x.com/HOOPPICK_com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F97316] px-4 py-2 text-xs font-extrabold text-[#0B1120] hover:bg-[#FB923C] transition-colors"
            >
              X (@HOOPPICK_com) ↗
            </a>
            <a
              href="https://www.youtube.com/@HoopPick-com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-bold text-white hover:border-[#F97316] hover:text-[#FB923C] transition-colors"
            >
              YouTube ↗
            </a>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white hover:border-white/40 transition-colors"
            >
              ← 読書ブログへ戻る
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
