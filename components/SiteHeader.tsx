import Link from 'next/link';
import { CATEGORIES, SITE_CONFIG } from '@/lib/site-config';
import { KohaiAvatar } from './KohaiAvatar';
import { ScrollHideBridge } from './ScrollHideBridge';

export function SiteHeader() {
  const catList = Object.values(CATEGORIES);

  return (
    <header className="site-top-bar border-b border-bw-border bg-bw-paper/95 backdrop-blur-sm">
      <ScrollHideBridge />
      <div className="mx-auto max-w-5xl px-3.5 sm:px-4 py-2.5 flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Link
            href="/"
            className="flex items-center gap-2 min-w-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-bw-navy rounded-lg"
          >
            <KohaiAvatar size={34} className="shrink-0" />
            <div className="min-w-0 flex items-center gap-1.5">
              <span className="hidden sm:inline-block shrink-0 rounded bg-bw-lime px-1.5 py-0.5 text-[0.7rem] font-extrabold tracking-wide text-bw-ink">
                BookWorm
              </span>
              <span className="font-extrabold text-[0.92rem] sm:text-base text-bw-ink truncate group-hover:text-bw-navy transition-colors">
                {SITE_CONFIG.blogName}
              </span>
            </div>
          </Link>
        </div>

        <nav aria-label="ブログナビゲーション" className="flex items-center gap-2 sm:gap-4 shrink-0 text-xs sm:text-sm font-bold">
          <Link
            href="/about"
            className="hidden sm:inline-block text-bw-inkSoft hover:text-bw-navy px-2 py-1 rounded transition-colors"
          >
            このブログについて
          </Link>
          <a
            href={`${SITE_CONFIG.siteOrigin}/jp`}
            className="whitespace-nowrap rounded-full border border-bw-ink/30 bg-bw-parchment px-2.5 sm:px-3 py-1 text-bw-ink hover:bg-bw-lime transition-colors"
          >
            <span className="hidden sm:inline">BookWorm</span>本館 →
          </a>
        </nav>
      </div>

      {/* Compact scrollable category ribbon */}
      <div className="border-t border-bw-border/70 bg-bw-parchment/55">
        <div className="mx-auto max-w-5xl px-4 py-1.5 flex items-center gap-2 overflow-x-auto">
          <Link
            href="/"
            className="shrink-0 rounded-full bg-white border border-bw-border px-3 py-0.5 text-xs font-bold text-bw-ink hover:border-bw-navy hover:text-bw-navy transition-colors"
          >
            すべて
          </Link>
          {catList.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.id}`}
              className="shrink-0 rounded-full bg-white border border-bw-border px-3 py-0.5 text-xs font-bold text-bw-inkSoft hover:border-bw-navy hover:text-bw-navy transition-colors"
            >
              {cat.shortName}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
