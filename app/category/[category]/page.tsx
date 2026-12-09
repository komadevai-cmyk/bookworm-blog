import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CATEGORIES, canonicalBlogUrl } from '@/lib/site-config';
import { formatJpDate, getAllPosts, getCategoryMeta, getPostsByCategory } from '@/lib/posts';
import { BlogSidebar } from '@/components/BlogSidebar';

export const dynamic = 'force-static';
export const dynamicParams = false;

interface PageProps {
  params: Promise<{ category: string }>;
}

export async function generateStaticParams() {
  return Object.keys(CATEGORIES).map((category) => ({ category }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category } = await params;
  if (!CATEGORIES[category]) return {};
  const cat = getCategoryMeta(category);
  return {
    title: `${cat.name}の記事一覧`,
    description: cat.description,
    alternates: { canonical: canonicalBlogUrl(`/category/${cat.id}`) },
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const { category } = await params;
  if (!CATEGORIES[category]) notFound();
  const cat = getCategoryMeta(category);
  const posts = getPostsByCategory(category);
  const allPosts = getAllPosts();

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-6 sm:py-8">
      <nav aria-label="パンくずリスト" className="mb-4 text-xs text-[#6B7280] flex items-center gap-1.5">
        <Link href="/" className="hover:text-[#1E3A5F] hover:underline">ホーム</Link>
        <span>›</span>
        <span className="text-[#333333] font-bold">{cat.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-7 items-start">
        <div className="min-w-0 bg-white border border-[#E5E5E0] rounded-[4px]">
          <header className="p-5 sm:p-6 border-b border-[#E5E5E0] bg-[#FAFAF8]">
            <span
              className="inline-block px-2 py-0.5 text-[11px] font-bold text-white rounded-[2px] mb-2"
              style={{ backgroundColor: cat.accent }}
            >
              カテゴリ
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-[#1A1A1A]">{cat.name}</h1>
            <p className="mt-1.5 text-xs sm:text-sm text-[#555555]">{cat.description}</p>
          </header>

          {posts.length > 0 ? (
            <div className="divide-y divide-[#EFEFED]">
              {posts.map((post, idx) => (
                <article key={post.slug} className="p-4 sm:p-5 hover:bg-[#FCFBF9] transition-colors">
                  <Link
                    href={`/${post.slug}`}
                    className="group grid grid-cols-1 sm:grid-cols-[220px_minmax(0,1fr)] gap-4 items-start"
                  >
                    <div className="aspect-[16/9] overflow-hidden rounded-[3px] border border-[#E6E6E0] bg-[#F4EFE6]">
                      <img
                        src={post.eyecatch}
                        alt={post.eyecatchAlt || post.title}
                        width={1200}
                        height={675}
                        fetchPriority={idx === 0 ? 'high' : undefined}
                        loading={idx === 0 ? undefined : 'lazy'}
                        className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                    <div className="min-w-0">
                      <time dateTime={post.publishedAt} className="text-[11px] text-[#767676]">
                        {formatJpDate(post.publishedAt)}
                      </time>
                      <h2 className="mt-1 text-base font-bold leading-snug text-[#1A1A1A] group-hover:text-[#1E3A5F] group-hover:underline">
                        {post.title}
                      </h2>
                      <p className="mt-2 text-xs leading-relaxed text-[#555555] line-clamp-2">
                        {post.description}
                      </p>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-sm text-[#555555]">
              このカテゴリの記事は順次公開予定です。
            </div>
          )}
        </div>

        <BlogSidebar allPosts={allPosts} />
      </div>
    </div>
  );
}
