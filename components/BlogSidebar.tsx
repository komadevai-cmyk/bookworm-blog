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
  // Curated popular ranking order (pillar + high-demand flagship posts)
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
    <aside aria-label="サイドバー" className="space-y-6">
      {/* 1. Author Profile Widget (Classic Japanese Blogger Sidebar) */}
      <section className="bg-white border border-[#E5E5E0] rounded-[4px] p-5">
        <h2 className="widget-heading">書いている人</h2>
        <div className="flex flex-col items-center text-center">
          <KohaiAvatar size={84} className="mb-3" />
          <p className="font-bold text-[15px] text-[#1A1A1A]">{SITE_CONFIG.authorName}</p>
          <p className="text-[11px] text-[#767676] mt-0.5">
            BookWorm 編集部／読書と現場仕事術のメモ帳
          </p>
          <p className="mt-3 text-xs leading-relaxed text-[#4B5563] text-left">
            キラキラ自己啓発が苦手な現場派の後輩キャラ。名著の公開一次情報と論文だけを使って「明日の職場で何を削るか」を本音で整理しています。未購入本は未購入と正直に書きます。
          </p>
          <Link
            href="/about"
            className="mt-3.5 inline-block text-xs font-bold text-[#1E3A5F] hover:underline"
          >
            プロフィール・編集方針を読む »
          </Link>
        </div>
      </section>

      {/* 2. Blog Search Box */}
      <section className="bg-white border border-[#E5E5E0] rounded-[4px] p-5">
        <h2 className="widget-heading">記事を検索</h2>
        <SidebarSearchBox
          posts={allPosts.map((p) => ({
            slug: p.slug,
            title: p.title,
            bookTitle: p.bookTitle,
            tags: p.tags || [],
          }))}
        />
      </section>

      {/* 3. Popular Articles Ranking (1..5 with rank badge) */}
      <section className="bg-white border border-[#E5E5E0] rounded-[4px] p-5">
        <h2 className="widget-heading">よく読まれている記事</h2>
        <ol className="space-y-3.5">
          {popularPosts.slice(0, 5).map((post, i) => (
            <li key={post.slug} className="border-b border-[#F1F1ED] pb-3 last:border-b-0 last:pb-0">
              <Link
                href={`/${post.slug}`}
                className="group flex items-start gap-2.5"
              >
                <div className="relative w-[84px] aspect-[16/9] shrink-0 overflow-hidden rounded-[2px] bg-[#EFEFED]">
                  <img
                    src={post.eyecatch}
                    alt={post.title}
                    width={168}
                    height={95}
                    loading="lazy"
                    className="h-full w-full object-cover group-hover:opacity-90 transition-opacity"
                  />
                  <span
                    className="absolute top-0 left-0 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white"
                    style={{
                      backgroundColor: i === 0 ? '#B45309' : i === 1 ? '#475569' : i === 2 ? '#78716C' : '#1E3A5F',
                    }}
                  >
                    {i + 1}
                  </span>
                </div>
                <span
                  className={`text-xs leading-snug font-medium group-hover:text-[#1E3A5F] group-hover:underline line-clamp-3 ${
                    currentSlug === post.slug ? 'font-bold text-[#1E3A5F]' : 'text-[#2B2B2B]'
                  }`}
                >
                  {post.title}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Category List with Counts */}
      <section className="bg-white border border-[#E5E5E0] rounded-[4px] p-5">
        <h2 className="widget-heading">カテゴリ</h2>
        <ul className="divide-y divide-[#F1F1ED] text-[13px]">
          {Object.values(CATEGORIES).map((cat) => {
            const count = allPosts.filter((p) => p.category === cat.id).length;
            return (
              <li key={cat.id}>
                <Link
                  href={`/category/${cat.id}`}
                  className="py-2 flex items-center justify-between text-[#333333] hover:text-[#1E3A5F] group"
                >
                  <span className="group-hover:underline">{cat.name}</span>
                  <span className="text-[11px] text-[#767676] bg-[#F3F4F6] px-2 py-0.5 rounded-sm">
                    {count}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 5. Sticky Article TOC on article pages */}
      {toc && toc.length >= 2 ? (
        <section className="hidden lg:block sticky top-5 bg-white border border-[#E5E5E0] rounded-[4px] p-5">
          <h2 className="widget-heading">この記事の目次</h2>
          <ol className="space-y-2 text-xs text-[#4B5563] list-decimal list-inside">
            {toc.map((item) => (
              <li key={item.id} className="leading-snug">
                <a href={`#${item.id}`} className="hover:text-[#1E3A5F] hover:underline">
                  {item.text}
                </a>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {/* 6. Understated BookWorm Main Site Link */}
      <section className="bg-[#FAF8F4] border border-[#DFDBD2] rounded-[4px] p-4">
        <p className="text-[11px] font-bold text-[#1E3A5F]">姉妹サイト・BookWorm本館</p>
        <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
          漱石・太宰・芥川など青空文庫の名作を、1行ずつの注釈＆考察つきで無料公開しています。
        </p>
        <a
          href={`${SITE_CONFIG.siteOrigin}/jp`}
          className="mt-2.5 inline-block text-xs font-bold text-[#1E3A5F] underline hover:opacity-80"
        >
          BookWorm本館を開く ↗
        </a>
      </section>
    </aside>
  );
}
