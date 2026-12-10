'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { type SidebarPostSummary, type TocItem } from '@/lib/posts';
import { KohaiAvatar } from './KohaiAvatar';

interface BasketballArticleSidebarProps {
  basketballPosts: SidebarPostSummary[];
  toc?: TocItem[];
  currentSlug?: string;
}

export function BasketballArticleSidebar({
  basketballPosts,
  toc,
  currentSlug,
}: BasketballArticleSidebarProps) {
  const [q, setQ] = useState('');

  const popularOrder = [
    'nba-how-to-watch-japan-guide',
    'basketball-backpack-cager-asics',
    'outdoor-basketball-jordan-luka-77-pf',
    'minibus-kids-basketball-shoes-guide',
    'hachimura-rui-uniform-guide',
  ];
  const bySlug = new Map(basketballPosts.map((p) => [p.slug, p]));
  const popularPosts: SidebarPostSummary[] = [];
  for (const s of popularOrder) {
    const hit = bySlug.get(s);
    if (hit) popularPosts.push(hit);
  }
  for (const p of basketballPosts) {
    if (popularPosts.length >= 5) break;
    if (!popularPosts.some((x) => x.slug === p.slug)) popularPosts.push(p);
  }

  const searchMatches = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    return basketballPosts
      .filter((p) => {
        const hay = `${p.title} ${p.bookTitle} ${(p.tags || []).join(' ')}`.toLowerCase();
        return hay.includes(term);
      })
      .slice(0, 6);
  }, [basketballPosts, q]);

  return (
    <aside aria-label="バスケ・NBAサイドバー" className="space-y-6">
      {/* 1. Sporty Arena Profile Card */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111827] shadow-[0_8px_28px_rgba(0,0,0,0.35)]">
        <div className="h-14 bg-gradient-to-r from-[#F97316]/35 via-[#1E293B] to-[#0EA5E9]/25" />
        <div className="px-5 pb-6 -mt-9 flex flex-col items-center text-center">
          <KohaiAvatar size={80} className="border-[#F97316] ring-4 ring-[#111827]" />
          <p className="mt-3 font-sport text-[10px] tracking-[0.2em] uppercase text-[#FB923C] font-bold">
            HOOPPICK // NBA &amp; BASKETBALL
          </p>
          <p className="mt-0.5 font-sans font-extrabold text-base text-white">
            不細工ハーフ後輩
          </p>
          <p className="mt-2.5 text-xs leading-[1.8] text-slate-300 text-left">
            観戦環境・バッシュ・ミニバスギア・正規品ユニフォームまで、買って後悔しない選び方だけを本音で検証しています。
          </p>
          <Link
            href="/category/basketball"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#F97316] px-4 py-1.5 text-xs font-extrabold text-[#0B1120] hover:bg-[#FB923C] transition-colors"
          >
            ← バスケ・NBAハブへ戻る
          </Link>
        </div>
      </section>

      {/* 2. Dark Glass Basketball Search */}
      <section className="rounded-2xl border border-white/10 bg-[#111827] p-5 shadow-[0_6px_22px_rgba(0,0,0,0.3)]">
        <h2 className="font-sport text-xs tracking-[0.16em] uppercase text-[#FB923C] font-bold mb-3 flex items-center gap-2">
          <span className="inline-block w-1 h-4 rounded-full bg-[#F97316]" />
          バスケ記事をさがす
        </h2>
        <div className="relative">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="バッシュ・ケイジャー・八村..."
            className="w-full rounded-xl border border-white/15 bg-[#0B1120] pl-3.5 pr-9 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#F97316] focus:outline-none transition-colors"
          />
          <span aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">
            🔍
          </span>
        </div>
        {q.trim() ? (
          <ul className="mt-3 divide-y divide-white/10 text-xs">
            {searchMatches.length > 0 ? (
              searchMatches.map((m) => (
                <li key={m.slug} className="py-2">
                  <Link href={`/${m.slug}`} className="text-slate-200 hover:text-[#FB923C] transition-colors line-clamp-2">
                    {m.title}
                  </Link>
                </li>
              ))
            ) : (
              <li className="py-2 text-slate-500">一致する記事がありません</li>
            )}
          </ul>
        ) : null}
      </section>

      {/* 3. Popular Basketball Guides (01..05 Oswald Orange Numerals) */}
      <section className="rounded-2xl border border-white/10 bg-[#111827] p-5 shadow-[0_6px_22px_rgba(0,0,0,0.3)]">
        <h2 className="font-sport text-xs tracking-[0.16em] uppercase text-[#FB923C] font-bold mb-3.5 flex items-center gap-2">
          <span className="inline-block w-1 h-4 rounded-full bg-[#F97316]" />
          よく読まれるバスケ記事
        </h2>
        <ol className="divide-y divide-white/10">
          {popularPosts.slice(0, 5).map((post, i) => (
            <li key={post.slug} className="py-3 first:pt-0 last:pb-0">
              <Link href={`/${post.slug}`} className="group flex items-start gap-3">
                <span className="font-sport text-lg font-bold leading-none text-[#F97316] w-6 shrink-0 pt-0.5">
                  0{i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-xs leading-[1.6] font-semibold group-hover:text-[#FB923C] transition-colors line-clamp-2 ${
                      currentSlug === post.slug ? 'text-[#FB923C]' : 'text-slate-100'
                    }`}
                  >
                    {post.title}
                  </p>
                  <p className="mt-1 text-[10.5px] text-slate-400 truncate">{post.bookTitle}</p>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Sticky Dark Article TOC */}
      {toc && toc.length >= 2 ? (
        <section className="hidden lg:block sticky top-16 rounded-2xl border border-white/10 bg-[#111827] p-5 shadow-[0_6px_22px_rgba(0,0,0,0.3)]">
          <h2 className="font-sport text-xs tracking-[0.16em] uppercase text-[#FB923C] font-bold mb-3 flex items-center gap-2">
            <span className="inline-block w-1 h-4 rounded-full bg-[#F97316]" />
            この記事の目次
          </h2>
          <ol className="space-y-2 text-xs text-slate-300 list-decimal list-inside">
            {toc.map((item) => (
              <li key={item.id} className="leading-relaxed">
                <a href={`#${item.id}`} className="hover:text-[#FB923C] transition-colors">
                  {item.text}
                </a>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {/* 5. YouTube & X Promo Card */}
      <section className="rounded-2xl border border-[#F97316]/30 bg-gradient-to-br from-[#1B1822] via-[#141A2C] to-[#0F172A] p-5 text-slate-100">
        <p className="font-sport text-[10px] tracking-[0.2em] uppercase text-[#FB923C] font-bold">
          HOOPPICK VIDEO &amp; X
        </p>
        <p className="mt-1.5 text-sm font-extrabold leading-snug text-white">
          NBA 3D検証＆10選ショート動画も更新中
        </p>
        <p className="mt-2 text-xs leading-relaxed text-slate-300">
          「もしもシャックの中にカリーが宿ったら？」など人気ショート動画はYouTubeで公開中！
        </p>
        <div className="mt-3.5 flex flex-wrap gap-2">
          <a
            href="https://www.youtube.com/@HoopPick-com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full bg-[#DC2626] px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#EF4444] transition-colors"
          >
            ▶ YouTubeを見る ↗
          </a>
          <a
            href="https://x.com/HOOPPICK_com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-[11px] font-bold text-slate-200 hover:border-[#F97316] hover:text-[#FB923C] transition-colors"
          >
            X @HOOPPICK_com ↗
          </a>
        </div>
      </section>
    </aside>
  );
}
