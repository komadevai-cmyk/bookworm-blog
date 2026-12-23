import Link from 'next/link';
import { SITE_CONFIG, canonicalBlogUrl } from '@/lib/site-config';
import { formatJpDate, getAllPosts, getCategoryMeta, getCleanCoverPhoto } from '@/lib/posts';
import { BlogSidebar } from '@/components/BlogSidebar';
import { PostFeedClient, type FeedPostItem } from '@/components/PostFeedClient';
import { YouTubeShowcaseSection } from '@/components/YouTubeShowcaseSection';

export const dynamic = 'force-static';

export default function BlogHomePage() {
  const posts = getAllPosts();
  const leadPost = posts.find((p) => p.isPillar) || posts[0] || null;
  // Pick 2 distinct evergreen favorites (1 book + 1 basketball) for the hero side-mosaic
  const preferredSideSlugs = ['atomic-habits-procrastination', 'nba-how-to-watch-japan-guide'];
  const bySlug = new Map(posts.map((p) => [p.slug, p]));
  const sidePicks = preferredSideSlugs
    .map((s) => bySlug.get(s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p && p.slug !== leadPost?.slug));
  if (sidePicks.length < 2) {
    for (const p of posts) {
      if (sidePicks.length >= 2) break;
      if (p.slug !== leadPost?.slug && !sidePicks.some((x) => x.slug === p.slug)) {
        sidePicks.push(p);
      }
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
      eyecatch: getCleanCoverPhoto(p),
      eyecatchAlt: p.eyecatchAlt,
      isPillar: p.isPillar,
    };
  });

  const webSiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: SITE_CONFIG.blogName,
    description: SITE_CONFIG.description,
    url: canonicalBlogUrl(''),
    inLanguage: 'ja',
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.brandParent,
      url: SITE_CONFIG.mainSiteOrigin,
    },
    author: {
      '@type': 'Person',
      name: SITE_CONFIG.authorName,
      url: canonicalBlogUrl('/about'),
    },
  };

  return (
    <div className="mx-auto max-w-[1140px] px-4 sm:px-6 py-7 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd) }}
      />
      <h1 className="sr-only">{SITE_CONFIG.fullTitle}</h1>

      {/* Stylish Editorial Magazine Hero: Unobstructed 16:9 Lead Thumbnail + 2 Curated Picks */}
      {leadPost ? (
        <section className="mb-12" aria-label="注目の特集記事">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left 8-col Split Feature Card (ZERO text overlaid on thumbnail!) */}
            <Link
              href={`/${leadPost.slug}`}
              className="lg:col-span-8 group flex flex-col overflow-hidden rounded-2xl border border-[#E5DFD3] bg-white shadow-[0_4px_20px_rgba(36,32,28,0.05)] hover:shadow-[0_10px_28px_rgba(36,32,28,0.09)] transition-all"
            >
              <div className="aspect-[16/9] w-full overflow-hidden bg-[#F5F2EC] border-b border-[#EFEBE3]">
                <img
                  src={getCleanCoverPhoto(leadPost)}
                  alt={leadPost.eyecatchAlt || leadPost.title}
                  width={1200}
                  height={675}
                  fetchPriority="high"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </div>
              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2.5 text-xs text-[#8A8176]">
                    <span className="rounded-full bg-[#FAF5EC] border border-[#E6D7BE] px-2.5 py-0.5 font-bold text-[#9A6B42]">
                      FEATURED GUIDE
                    </span>
                    <time dateTime={leadPost.publishedAt}>{formatJpDate(leadPost.publishedAt)}</time>
                    <span>・約{leadPost.readingMinutes}分</span>
                  </div>
                  <h2 className="mt-2.5 font-serif text-lg sm:text-xl font-bold leading-[1.45] text-[#24201C] group-hover:text-[#9A6B42] transition-colors">
                    {leadPost.title}
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#665F56] line-clamp-2">
                    {leadPost.description}
                  </p>
                </div>
              </div>
            </Link>

            {/* Right 4-col Two Curated Editorial Side Picks (Full 16:9 Uncropped!) */}
            <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
              {sidePicks.map((post) => {
                const cat = getCategoryMeta(post.category);
                return (
                  <Link
                    key={post.slug}
                    href={`/${post.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[#E8E3D9] bg-white shadow-[0_2px_12px_rgba(36,32,28,0.04)] hover:shadow-[0_8px_22px_rgba(36,32,28,0.08)] transition-all"
                  >
                    <div className="aspect-[16/9] w-full overflow-hidden bg-[#F5F2EC] border-b border-[#EFEBE3]">
                      <img
                        src={getCleanCoverPhoto(post)}
                        alt={post.eyecatchAlt || post.title}
                        width={1200}
                        height={675}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-4 flex flex-col justify-center min-w-0">
                      <div className="flex items-center gap-2 text-[11px] text-[#8A8176]">
                        <span className="font-medium text-[#9A6B42]">{cat.shortName}</span>
                        <span>・</span>
                        <time dateTime={post.publishedAt}>{formatJpDate(post.publishedAt)}</time>
                      </div>
                      <h3 className="mt-1 font-serif text-[14.5px] font-bold leading-[1.48] text-[#24201C] group-hover:text-[#9A6B42] transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* Refined 2-Column Editorial Body */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_310px] gap-9 items-start">
        <div className="min-w-0">
          <YouTubeShowcaseSection variant="light" />
          <PostFeedClient posts={feedItems} />
        </div>
        <BlogSidebar allPosts={posts} />
      </div>
    </div>
  );
}
