import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CATEGORIES, SITE_CONFIG, canonicalBlogUrl } from '@/lib/site-config';
import { getCategoryMeta, getPostsByCategory } from '@/lib/posts';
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

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <nav aria-label="パンくずリスト" className="mb-4 text-xs text-bw-muted flex items-center gap-1.5">
        <a href={`${SITE_CONFIG.siteOrigin}/`} className="hover:underline">BookWorm</a>
        <span>/</span>
        <Link href="/" className="hover:underline">ブログ</Link>
        <span>/</span>
        <span className="font-bold text-bw-ink">{cat.name}</span>
      </nav>

      <header className="rounded-2xl border border-bw-border bg-white p-6 shadow-sm mb-8">
        <span
          className="inline-block rounded-full px-3 py-0.5 text-xs font-extrabold text-white mb-2"
          style={{ backgroundColor: cat.accent }}
        >
          カテゴリ
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-bw-ink">{cat.name}</h1>
        <p className="mt-2 text-sm text-bw-inkSoft">{cat.description}</p>
      </header>

      {posts.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, idx) => (
            <PostCard key={post.slug} post={post} priority={idx === 0} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-bw-border bg-white p-8 text-center">
          <p className="text-sm text-bw-inkSoft">このカテゴリの記事は順次公開予定です。</p>
          <Link href="/" className="mt-4 inline-block text-sm font-extrabold text-bw-navy hover:underline">
            ← ブログトップへ戻る
          </Link>
        </div>
      )}
    </div>
  );
}
