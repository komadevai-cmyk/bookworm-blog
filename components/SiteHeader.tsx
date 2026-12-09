import Link from 'next/link';
import { CATEGORIES, SITE_CONFIG } from '@/lib/site-config';
import { KohaiAvatar } from './KohaiAvatar';

export function SiteHeader() {
  const catList = Object.values(CATEGORIES);

  return (
    <header className="bg-white border-b border-[#E5E5E0]">
      {/* Top quiet tagline bar (classic Japanese blog feel) */}
      <div className="border-b border-[#EFEFED] bg-[#FAFAF8] text-[11px] text-[#666666]">
        <div className="mx-auto max-w-[1100px] px-4 py-1.5 flex items-center justify-between gap-3">
          <p className="truncate">
            名著・ビジネス書から解き明かす「仕事とキャリア」のリアルな実践メモ
          </p>
          <div className="hidden sm:flex items-center gap-4 shrink-0">
            <Link href="/about" className="hover:text-[#1E3A5F] hover:underline">
              プロフィール・編集方針
            </Link>
            <a
              href={`${SITE_CONFIG.siteOrigin}/jp`}
              className="hover:text-[#1E3A5F] hover:underline"
            >
              BookWorm本館（青空文庫）↗
            </a>
          </div>
        </div>
      </div>

      {/* Editorial Masthead */}
      <div className="mx-auto max-w-[1100px] px-3.5 sm:px-4 py-3.5 sm:py-5 flex items-center justify-between gap-2.5 sm:gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 sm:gap-3 min-w-0 group focus:outline-none"
        >
          <KohaiAvatar size={42} className="w-9 h-9 sm:w-12 sm:h-12" />
          <div className="min-w-0">
            <div className="font-serif text-[15px] sm:text-[1.45rem] font-bold tracking-tight text-[#1A1A1A] group-hover:text-[#1E3A5F] transition-colors leading-snug">
              {SITE_CONFIG.blogName}
            </div>
            <p className="text-[11px] sm:text-xs text-[#6B7280] mt-0.5 truncate">
              BookWorm 公式ブログ｜名著の要点を明日の仕事へ
            </p>
          </div>
        </Link>

        <div className="sm:hidden shrink-0">
          <a
            href={`${SITE_CONFIG.siteOrigin}/jp`}
            className="text-[11px] font-bold text-[#1E3A5F] border border-[#CBD5E1] rounded px-2 py-1 bg-[#F8FAFC] whitespace-nowrap"
          >
            本館 ↗
          </a>
        </div>
      </div>

      {/* Classic Full-Width Global Navigation Bar (SWELL / WordPress style) */}
      <nav
        aria-label="グローバルナビゲーション"
        className="bg-[#1E3A5F] text-white"
      >
        <div className="mx-auto max-w-[1100px] px-2 sm:px-4 flex items-center overflow-x-auto text-[13px] font-medium">
          <Link
            href="/"
            className="shrink-0 px-3.5 py-2.5 hover:bg-[#152943] transition-colors border-r border-white/10"
          >
            ホーム
          </Link>
          {catList.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.id}`}
              className="shrink-0 px-3.5 py-2.5 hover:bg-[#152943] transition-colors border-r border-white/10"
            >
              {cat.shortName}
            </Link>
          ))}
          <Link
            href="/about"
            className="shrink-0 px-3.5 py-2.5 hover:bg-[#152943] transition-colors"
          >
            運営者について
          </Link>
        </div>
      </nav>
    </header>
  );
}
