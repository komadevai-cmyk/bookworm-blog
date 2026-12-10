import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CATEGORIES, canonicalBlogUrl } from '@/lib/site-config';
import { getAllPosts, getCategoryMeta, getPostsByCategory } from '@/lib/posts';
import { BlogSidebar } from '@/components/BlogSidebar';
import { PostCard } from '@/components/PostCard';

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
    <div className="mx-auto max-w-[1140px] px-4 sm:px-6 py-7 sm:py-10">
      <nav aria-label="パンくずリスト" className="mb-5 text-xs text-[#8A8176] flex items-center gap-1.5">
        <Link href="/" className="hover:text-[#9A6B42] transition-colors">ホーム</Link>
        <span>/</span>
        <span className="text-[#24201C] font-medium">{cat.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_310px] gap-9 items-start">
        <div className="min-w-0">
          <header className="mb-7 rounded-2xl border border-[#E8E3D9] bg-white p-6 shadow-[0_2px_12px_rgba(36,32,28,0.03)]">
            <p className="text-[10px] tracking-[0.2em] uppercase text-[#9A6B42] font-bold">
              CATEGORY ARCHIVE
            </p>
            <h1 className="mt-1 font-serif text-2xl font-bold text-[#24201C]">{cat.name}</h1>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#6E665C]">{cat.description}</p>
          </header>

          {posts.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2">
              {posts.map((post, idx) => (
                <PostCard key={post.slug} post={post} priority={idx === 0} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E8E3D9] bg-white p-8 text-center text-sm text-[#6E665C]">
              このカテゴリの記事は順次公開予定です。
            </div>
          )}
        </div>

        <BlogSidebar allPosts={allPosts} />
      </div>
    </div>
  );
}
