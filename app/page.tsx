import Link from 'next/link';
import { SITE_CONFIG, canonicalBlogUrl } from '@/lib/site-config';
import { formatJpDate, getAllPosts, getCategoryMeta, getCleanCoverPhoto } from '@/lib/posts';
import { BlogSidebar } from '@/components/BlogSidebar';
import { PostFeedClient, type FeedPostItem } from '@/components/PostFeedClient';

export const dynamic = 'force-static';

export default function BlogHomePage() {
  const posts = getAllPosts();
  const leadPost = posts.find((p) => p.isPillar) || posts[0] || null;
  // Pick 2 distinct evergreen favorites for the hero side-mosaic so they don't visually repeat the top 2 newest cards below
  const preferredSideSlugs = ['atomic-habits-procrastination', 'zero-second-thinking-memo'];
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
    <div className="mx-auto max-w-[1140px] px-4 sm:px-6 py-7 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd) }}
      />
      <h1 className="sr-only">{SITE_CONFIG.fullTitle}</h1>

      {/* Stylish Asymmetric Editorial Magazine Mosaic (&Premium / 北欧、暮らしの道具店 feel) */}
      {leadPost ? (
        <section className="mb-12" aria-label="注目の特集記事">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left 7-col Cinematic Featured Lead */}
            <Link
              href={`/${leadPost.slug}`}
              className="lg:col-span-7 group relative block overflow-hidden rounded-2xl border border-[#E5DFD3] bg-[#24201C] min-h-[300px] sm:min-h-[390px] shadow-[0_6px_28px_rgba(36,32,28,0.08)]"
            >
              <img
                src={getCleanCoverPhoto(leadPost)}
                alt={leadPost.eyecatchAlt || leadPost.title}
                width={1200}
                height={675}
                fetchPriority="high"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#181410]/90 via-[#181410]/25 to-transparent" />
              <div className="relative z-10 flex h-full flex-col justify-between p-5 sm:p-7">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#FAF8F4]/95 px-3 py-1 text-[11px] font-bold tracking-[0.08em] text-[#24201C]">
                    FEATURED GUIDE
                  </span>
                </div>
                <div>
                  <p className="text-xs text-[#E8D9C5] mb-1.5">
                    {formatJpDate(leadPost.publishedAt)} ・ 約{leadPost.readingMinutes}分
                  </p>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold leading-[1.42] text-white group-hover:text-[#F0DFC8] transition-colors">
                    {leadPost.title}
                  </h2>
                  <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-white/85 line-clamp-2 max-w-xl">
                    {leadPost.description}
                  </p>
                </div>
              </div>
            </Link>

            {/* Right 5-col Two Curated Editorial Side Picks */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
              {sidePicks.map((post) => {
                const cat = getCategoryMeta(post.category);
                return (
                  <Link
                    key={post.slug}
                    href={`/${post.slug}`}
                    className="group flex flex-col sm:flex-col lg:flex-row overflow-hidden rounded-2xl border border-[#E8E3D9] bg-white shadow-[0_2px_14px_rgba(36,32,28,0.04)] hover:shadow-[0_8px_24px_rgba(36,32,28,0.08)] transition-all"
                  >
                    <div className="relative aspect-[16/10] lg:aspect-auto lg:w-[44%] shrink-0 overflow-hidden bg-[#ECE7DD]">
                      <img
                        src={getCleanCoverPhoto(post)}
                        alt={post.eyecatchAlt || post.title}
                        width={1200}
                        height={675}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                      />
                    </div>
                    <div className="p-4 sm:p-5 flex flex-col justify-center min-w-0">
                      <div className="flex items-center gap-2 text-[11px] text-[#8A8176]">
                        <span className="font-medium text-[#9A6B42]">{cat.shortName}</span>
                        <span>・</span>
                        <time dateTime={post.publishedAt}>{formatJpDate(post.publishedAt)}</time>
                      </div>
                      <h3 className="mt-1.5 font-serif text-[15px] font-bold leading-[1.5] text-[#24201C] group-hover:text-[#9A6B42] transition-colors line-clamp-3">
                        {post.title}
                      </h3>
                      <p className="mt-2 text-[11px] text-[#8A8176] truncate">
                        {post.bookTitle}
                      </p>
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
          <PostFeedClient posts={feedItems} />
        </div>
        <BlogSidebar allPosts={posts} />
      </div>
    </div>
  );
}
