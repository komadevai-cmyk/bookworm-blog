import Link from 'next/link';
import { CATEGORIES, SITE_CONFIG } from '@/lib/site-config';
import { type BlogPost, type TocItem } from '@/lib/posts';
import { KohaiAvatar } from './KohaiAvatar';
import { SidebarSearchBox } from './SidebarSearchBox';

interface BlogSidebarProps {
  allPosts: BlogPost[];
  toc?: TocItem[];
  currentSlug?: string;
}

export function BlogSidebar({ allPosts, toc, currentSlug }: BlogSidebarProps) {
  const popularOrder = [
    'work-books-7-guide',
    'influence-weapons-say-no',
    'atomic-habits-procrastination',
    'issue-driven-work-priority',
    'sleep-science-workday-recovery',
  ];
  const bySlug = new Map(allPosts.map((p) => [p.slug, p]));
  const popularPosts: BlogPost[] = [];
  for (const s of popularOrder) {
    const hit = bySlug.get(s);
    if (hit) popularPosts.push(hit);
  }
  for (const p of allPosts) {
    if (popularPosts.length >= 5) break;
    if (!popularPosts.some((x) => x.slug === p.slug)) popularPosts.push(p);
  }

  return (
    <aside aria-label="サイドバー" className="space-y-7">
      {/* 1. Stylish Cat Profile Card */}
      <section className="overflow-hidden rounded-xl border border-[#E8E3D9] bg-white shadow-[0_2px_12px_rgba(36,32,28,0.03)]">
        <div className="h-14 bg-gradient-to-r from-[#EFE9DE] via-[#F5F0E6] to-[#EAE2D3]" />
        <div className="px-5 pb-6 -mt-10 flex flex-col items-center text-center">
          <KohaiAvatar size={86} className="ring-4 ring-white" />
          <p className="mt-3 font-serif font-bold text-base text-[#24201C] tracking-wide">
            {SITE_CONFIG.authorName}
          </p>
          <p className="text-[11px] tracking-[0.06em] text-[#9A6B42] mt-0.5">
            読書と現場仕事術のメモ帳
          </p>
          <p className="mt-3 text-xs leading-[1.85] text-[#5A534A] text-left">
            意識高い系のキラキラ自己啓発がちょっと苦手な現場派の後輩キャラ。名著の公開一次情報と論文だけで「明日の仕事をすこし軽くする視点」を本音で書いています。
          </p>
          <Link
            href="/about"
            className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#24201C] border-b border-[#9A6B42] pb-0.5 hover:text-[#9A6B42] transition-colors"
          >
            プロフィール・編集方針を読む →
          </Link>
        </div>
      </section>

      {/* 2. Search Widget */}
      <section className="rounded-xl border border-[#E8E3D9] bg-white p-5 shadow-[0_2px_12px_rgba(36,32,28,0.03)]">
        <h2 className="widget-heading">記事をさがす</h2>
        <SidebarSearchBox
          posts={allPosts.map((p) => ({
            slug: p.slug,
            title: p.title,
            bookTitle: p.bookTitle,
            tags: p.tags || [],
          }))}
        />
      </section>

      {/* 3. Stylish Editorial Ranking (01..05 Serif Numerals) */}
      <section className="rounded-xl border border-[#E8E3D9] bg-white p-5 shadow-[0_2px_12px_rgba(36,32,28,0.03)]">
        <h2 className="widget-heading">よく読まれている記事</h2>
        <ol className="divide-y divide-[#F0ECE4]">
          {popularPosts.slice(0, 5).map((post, i) => (
            <li key={post.slug} className="py-3 first:pt-0 last:pb-0">
              <Link href={`/${post.slug}`} className="group flex items-start gap-3">
                <span className="font-serif text-lg font-bold leading-none text-[#9A6B42]/80 w-6 shrink-0 pt-0.5">
                  0{i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-xs leading-[1.6] font-medium group-hover:text-[#9A6B42] transition-colors line-clamp-2 ${
                      currentSlug === post.slug ? 'font-bold text-[#9A6B42]' : 'text-[#24201C]'
                    }`}
                  >
                    {post.title}
                  </p>
                  <p className="mt-1 text-[10.5px] text-[#8A8176] truncate">{post.bookTitle}</p>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Category List */}
      <section className="rounded-xl border border-[#E8E3D9] bg-white p-5 shadow-[0_2px_12px_rgba(36,32,28,0.03)]">
        <h2 className="widget-heading">カテゴリ</h2>
        <ul className="divide-y divide-[#F0ECE4] text-[13px]">
          {Object.values(CATEGORIES).map((cat) => {
            const count = allPosts.filter((p) => p.category === cat.id).length;
            return (
              <li key={cat.id}>
                <Link
                  href={`/category/${cat.id}`}
                  className="py-2.5 flex items-center justify-between text-[#4A443D] hover:text-[#9A6B42] transition-colors"
                >
                  <span>{cat.name}</span>
                  <span className="text-[11px] font-serif text-[#8A8176]">{count}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 5. Sticky Article TOC */}
      {toc && toc.length >= 2 ? (
        <section className="hidden lg:block sticky top-28 rounded-xl border border-[#E8E3D9] bg-white p-5 shadow-[0_2px_12px_rgba(36,32,28,0.03)]">
          <h2 className="widget-heading">この記事の目次</h2>
          <ol className="space-y-2 text-xs text-[#5A534A] list-decimal list-inside">
            {toc.map((item) => (
              <li key={item.id} className="leading-relaxed">
                <a href={`#${item.id}`} className="hover:text-[#9A6B42] transition-colors">
                  {item.text}
                </a>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {/* 6. Understated BookWorm Literary Banner */}
      <section className="rounded-xl border border-[#E2D9C9] bg-[#24201C] p-5 text-[#FAF8F4]">
        <p className="text-[10px] tracking-[0.2em] uppercase text-[#D6B186] font-semibold">
          BOOKWORM ARCHIVE
        </p>
        <p className="mt-1.5 font-serif text-sm font-bold leading-snug">
          漱石・太宰・芥川の名作を、1行ずつ味わう。
        </p>
        <p className="mt-2 text-xs leading-relaxed text-[#D3CCC2]">
          BookWorm 本館では青空文庫の名作を行単位の注釈・考察つきで無料公開しています。
        </p>
        <a
          href={`${SITE_CONFIG.siteOrigin}/jp`}
          className="mt-3.5 inline-flex items-center gap-1 text-xs font-medium text-[#E8C9A1] hover:underline"
        >
          BookWorm本館を開く ↗
        </a>
      </section>
    </aside>
  );
}
