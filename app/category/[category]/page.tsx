import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CATEGORIES, SITE_CONFIG, canonicalBlogUrl } from '@/lib/site-config';
import {
  classifyBasketballSubGenre,
  formatJpDate,
  getAllPosts,
  getCategoryMeta,
  getCleanCoverPhoto,
  getPostsByCategory,
} from '@/lib/posts';
import { BlogSidebar } from '@/components/BlogSidebar';
import { PostCard } from '@/components/PostCard';
import {
  ZatsudanYouTubeShowcase,
  type ZatsudanVideoShowcaseItem,
} from '@/components/ZatsudanYouTubeShowcase';
import {
  BasketballHubClient,
  type BasketballCardItem,
} from '@/components/BasketballHubClient';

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
  const posts = getPostsByCategory(category);
  const url = canonicalBlogUrl(`/category/${cat.id}`);
  const title =
    category === 'basketball'
      ? 'NBA観戦・バッシュ・ミニバス比較ハブ｜バスケ記事まとめ'
      : `${cat.name}の記事一覧`;
  const description =
    category === 'basketball'
      ? '2026-27 NBA視聴方法・プロジェクター比較・バッシュ・ミニバス育成ギア・正規品ユニフォームまで、買って後悔しない選び方だけを本音で検証まとめ。'
      : cat.description;
  const rawImg =
    category === 'basketball'
      ? posts.find((p) => p.slug === 'nba-how-to-watch-japan-guide')?.eyecatch ||
        '/images/eyecatch/bball-nba-how-to-watch-japan-guide.png'
      : posts[0]?.eyecatch || '/images/eyecatch/thumb-work-books-7-guide.png';
  const normalizedImg = rawImg.replace(/^\/blog(?=\/)/, '');
  const ogImage = `${SITE_CONFIG.siteOrigin}${normalizedImg}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      locale: 'ja_JP',
      url,
      title,
      description,
      siteName: '不細工ハーフ後輩のブログ（BookWorm）',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 675,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const { category } = await params;
  if (!CATEGORIES[category]) notFound();
  const cat = getCategoryMeta(category);
  const posts = getPostsByCategory(category);

  // Bespoke Sporty Dark Arena Hub exclusively for Basketball & NBA
  if (category === 'basketball') {
    const items: BasketballCardItem[] = posts.map((p) => {
      const sub = classifyBasketballSubGenre(p);
      return {
        slug: p.slug,
        title: p.title,
        description: p.description,
        topicShort: p.bookTitle,
        subGenre: sub.id,
        subGenreLabel: sub.label,
        publishedAt: p.publishedAt,
        publishedLabel: formatJpDate(p.publishedAt),
        readingMinutes: p.readingMinutes,
        eyecatch: getCleanCoverPhoto(p),
        eyecatchAlt: p.eyecatchAlt || p.title,
        tags: p.tags || [],
      };
    });
    return <BasketballHubClient posts={items} />;
  }

  const allPosts = getAllPosts();
  const zatsudanVideos: ZatsudanVideoShowcaseItem[] =
    category === 'zatsudan'
      ? posts
          .filter((p) => Boolean(p.youtubeVideo?.id))
          .map((p) => ({
            id: p.youtubeVideo!.id,
            title: p.youtubeVideo!.title || p.title,
            slug: p.slug,
            articleTitle: p.title,
            publishedAt: p.publishedAt,
            publishAt: p.youtubeVideo!.publishAt,
            durationLabel: p.youtubeVideo!.durationLabel,
          }))
          .sort((a, b) => {
            const ta = Date.parse(b.publishAt || b.publishedAt || '2026-01-01');
            const tb = Date.parse(a.publishAt || a.publishedAt || '2026-01-01');
            return ta - tb;
          })
      : [];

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

          {category === 'zatsudan' && zatsudanVideos.length > 0 ? (
            <ZatsudanYouTubeShowcase videos={zatsudanVideos} />
          ) : null}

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
