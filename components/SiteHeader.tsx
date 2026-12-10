import Link from 'next/link';
import { CATEGORIES, SITE_CONFIG } from '@/lib/site-config';
import { KohaiAvatar } from './KohaiAvatar';

export function SiteHeader() {
  const catList = Object.values(CATEGORIES);

  return (
    <header className="bg-[#FAF8F4]/95 backdrop-blur-md border-b border-[#E8E3D9] sticky top-0 z-30">
      {/* Main airy editorial masthead */}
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

      {/* Delicate minimalist editorial hairline navigation (NO heavy corporate bar!) */}
      <nav
        aria-label="グローバルナビゲーション"
        className="border-t border-[#ECE7DD] bg-white/80"
      >
        <div className="mx-auto max-w-[1140px] px-3 sm:px-6 flex items-center gap-1 sm:gap-2 overflow-x-auto text-[12.5px] sm:text-[13px] text-[#5A534A]">
          <Link
            href="/"
            className="shrink-0 px-3 py-2.5 font-medium hover:text-[#24201C] border-b-2 border-transparent hover:border-[#9A6B42] transition-colors"
          >
            すべて
          </Link>
          {catList.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.id}`}
              className="shrink-0 px-3 py-2.5 font-medium hover:text-[#24201C] border-b-2 border-transparent hover:border-[#9A6B42] transition-colors"
            >
              {cat.shortName}
            </Link>
          ))}
          <Link
            href="/about"
            className="shrink-0 px-3 py-2.5 font-medium hover:text-[#24201C] border-b-2 border-transparent hover:border-[#9A6B42] transition-colors"
          >
            プロフィール
          </Link>
        </div>
      </nav>
    </header>
  );
}
