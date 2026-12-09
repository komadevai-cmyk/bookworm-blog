import Link from 'next/link';
import { SITE_CONFIG, canonicalBlogUrl } from '@/lib/site-config';
import { formatJpDate, getAllPosts, getCategoryMeta } from '@/lib/posts';
import { BlogSidebar } from '@/components/BlogSidebar';
import { PostFeedClient, type FeedPostItem } from '@/components/PostFeedClient';

export const dynamic = 'force-static';

export default function BlogHomePage() {
  const posts = getAllPosts();
  // Curated 3 distinct pickup favorites (Pillar + different categories from top newest rows)
  const pickupSlugs = [
    'work-books-7-guide',
    'atomic-habits-procrastination',
    'issue-driven-work-priority',
  ];
  const bySlug = new Map(posts.map((p) => [p.slug, p]));
  const pickupPosts = pickupSlugs
    .map((s) => bySlug.get(s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  if (pickupPosts.length < 3) {
    for (const p of posts) {
      if (pickupPosts.length >= 3) break;
      if (!pickupPosts.some((x) => x.slug === p.slug)) pickupPosts.push(p);
    }
  }

  const feedItems: FeedPostItem[] = posts.map((p) => {
    const cat = getCategoryMeta(p.category);
    return {
      slug: p.slug,
      title: p.title,
      description: p.description,
      bookTitle: p.bookTitle,
      category: p.category,
      categoryName: cat.shortName,
      categoryAccent: cat.accent,
      publishedAt: p.publishedAt,
      publishedLabel: formatJpDate(p.publishedAt),
      readingMinutes: p.readingMinutes,
      eyecatch: p.eyecatch,
      eyecatchAlt: p.eyecatchAlt,
      isPillar: p.isPillar,
    };
  });

  const webSiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: SITE_CONFIG.blogName,
    description: SITE_CONFIG.description,
    url: canonicalBlogUrl('/'),
    inLanguage: 'ja',
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.brandParent,
      url: SITE_CONFIG.siteOrigin,
    },
    author: {
      '@type': 'Person',
      name: SITE_CONFIG.authorName,
      url: canonicalBlogUrl('/about'),
    },
  };

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-6 sm:py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd) }}
      />

      {/* Screen-reader H1 for clean semantic hierarchy on home */}
      <h1 className="sr-only">{SITE_CONFIG.fullTitle}</h1>

      {/* Compact 3-Card Pickup Bar (Classic Japanese Blog Top Strip) */}
      {pickupPosts.length > 0 ? (
        <section className="mb-7" aria-label="ピックアップ記事">
          <div className="grid gap-3.5 sm:grid-cols-3">
            {pickupPosts.map((post, idx) => {
              const cat = getCategoryMeta(post.category);
              return (
                <Link
                  key={post.slug}
                  href={`/${post.slug}`}
                  className="group relative block overflow-hidden rounded-[4px] border border-[#E2E2DC] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-[#F4EFE6]">
                    <img
                      src={post.eyecatch}
                      alt={post.eyecatchAlt || post.title}
                      width={1200}
                      height={675}
                      fetchPriority={idx === 0 ? 'high' : undefined}
                      className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <span
                      className="absolute top-0 left-0 px-2 py-0.5 text-[10px] font-bold text-white"
                      style={{ backgroundColor: cat.accent }}
                    >
                      {post.isPillar ? 'おすすめまとめ' : 'PICK UP'}
                    </span>
                  </div>
                  <div className="p-3">
                    <p className="text-[13px] font-bold leading-snug text-[#1A1A1A] group-hover:text-[#1E3A5F] group-hover:underline line-clamp-2">
                      {post.title}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Authentic 2-Column Japanese Blog Grid (Main ~72% + Right 300px Sidebar) */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-7 items-start">
        <div className="min-w-0">
          <PostFeedClient posts={feedItems} />
        </div>
        <BlogSidebar allPosts={posts} />
      </div>
    </div>
  );
}
