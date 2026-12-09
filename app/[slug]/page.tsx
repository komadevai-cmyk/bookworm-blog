import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  formatJpDate,
  getAllPosts,
  getCategoryMeta,
  getPostBySlug,
  getRelatedPosts,
  prepareArticleBody,
} from '@/lib/posts';
import { SITE_CONFIG, canonicalBlogUrl } from '@/lib/site-config';
import { KohaiAvatar } from '@/components/KohaiAvatar';
import { PostCard } from '@/components/PostCard';
import { BlogSidebar } from '@/components/BlogSidebar';

export const dynamic = 'force-static';
export const dynamicParams = false;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};

  const url = canonicalBlogUrl(`/${post.slug}`);
  const ogImage = `${SITE_CONFIG.siteOrigin}${post.eyecatch}`;

  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: url },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      type: 'article',
      locale: 'ja_JP',
      url,
      title: post.title,
      description: post.description,
      siteName: `${SITE_CONFIG.blogName}（${SITE_CONFIG.brandParent}）`,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt || post.publishedAt,
      authors: [SITE_CONFIG.authorName],
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 675,
          alt: post.eyecatchAlt || post.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
      images: [ogImage],
    },
  };
}

export default async function BlogArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const allPosts = getAllPosts();
  const cat = getCategoryMeta(post.category);
  const { html, toc } = prepareArticleBody(post.bodyHtml);
  const related = getRelatedPosts(post, 4);
  const canonicalUrl = canonicalBlogUrl(`/${post.slug}`);
  const ogImage = `${SITE_CONFIG.siteOrigin}${post.eyecatch}`;

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    image: [ogImage],
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    inLanguage: 'ja',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    author: {
      '@type': 'Person',
      name: SITE_CONFIG.authorName,
      url: canonicalBlogUrl('/about'),
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.brandParent,
      url: SITE_CONFIG.siteOrigin,
    },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'ホーム',
        item: canonicalBlogUrl('/'),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: cat.name,
        item: canonicalBlogUrl(`/category/${cat.id}`),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: canonicalUrl,
      },
    ],
  };

  const faqJsonLd =
    post.faq && post.faq.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: post.faq.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a,
            },
          })),
        }
      : null;

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-6 sm:py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {faqJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      ) : null}

      {/* Breadcrumb */}
      <nav aria-label="パンくずリスト" className="mb-4 text-xs text-[#6B7280] flex flex-wrap items-center gap-1.5">
        <Link href="/" className="hover:text-[#1E3A5F] hover:underline">
          ホーム
        </Link>
        <span aria-hidden="true">›</span>
        <Link href={`/category/${cat.id}`} className="hover:text-[#1E3A5F] hover:underline">
          {cat.name}
        </Link>
        <span aria-hidden="true">›</span>
        <span className="text-[#4B5563] truncate max-w-[260px] sm:max-w-md">{post.bookTitle}</span>
      </nav>

      {/* Authentic 2-Column Japanese Blog Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-7 items-start">
        <div className="min-w-0">
          <article className="bg-white border border-[#E5E5E0] rounded-[4px] p-5 sm:p-8">
            {/* Category label + dates */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <Link
                href={`/category/${cat.id}`}
                className="px-2.5 py-0.5 font-bold text-white rounded-[2px]"
                style={{ backgroundColor: cat.accent }}
              >
                {cat.name}
              </Link>
              <time dateTime={post.publishedAt} className="text-[#767676]">
                公開：{formatJpDate(post.publishedAt)}
              </time>
              {post.updatedAt && post.updatedAt !== post.publishedAt ? (
                <time dateTime={post.updatedAt} className="text-[#767676]">
                  ／ 更新：{formatJpDate(post.updatedAt)}
                </time>
              ) : null}
              <span className="text-[#767676]">・約{post.readingMinutes}分で読めます</span>
            </div>

            {/* Single H1 */}
            <h1 className="mt-3.5 text-[clamp(1.38rem,1.08rem+1.4vw,1.88rem)] font-bold leading-[1.42] text-[#1A1A1A]">
              {post.title}
            </h1>

            {/* Quiet PR & book reference line */}
            <div className="mt-3 pb-3.5 border-b border-[#EFEFED] flex flex-wrap items-center justify-between gap-2 text-xs text-[#666666]">
              <span>
                取り上げる本：<strong className="text-[#222222]">{post.bookTitle}</strong>
                {post.bookAuthor ? `（${post.bookAuthor}）` : ''}
              </span>
              <span className="text-[11px] text-[#888888]">※本記事はプロモーションを含みます</span>
            </div>

            {/* Bright Editorial 1200x675 Eyecatch */}
            <figure className="mt-5 overflow-hidden rounded-[3px] border border-[#E5E5E0] bg-[#F4EFE6]">
              <img
                src={post.eyecatch}
                alt={post.eyecatchAlt || post.title}
                width={1200}
                height={675}
                fetchPriority="high"
                className="w-full h-auto block"
              />
            </figure>

            {/* Authentic Japanese Blog Speech Bubble (吹き出し) */}
            <div className="mt-6 flex items-start gap-4">
              <div className="flex flex-col items-center shrink-0">
                <KohaiAvatar size={56} />
                <span className="mt-1 text-[10px] text-[#767676] font-medium">後輩</span>
              </div>
              <div className="kohai-bubble flex-1 px-4 py-3 text-sm leading-relaxed text-[#2B2B2B]">
                {post.kohaiLeadQuote}
              </div>
            </div>

            {/* Native collapsible TOC */}
            {toc.length >= 2 ? (
              <details className="bw-disclosure mt-6" open>
                <summary>この記事の目次</summary>
                <ol className="px-6 pb-4 pt-1 space-y-1.5 text-[13px] text-[#4B5563] list-decimal list-inside">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`} className="hover:text-[#1E3A5F] hover:underline">
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </details>
            ) : null}

            {/* Main Prose */}
            <div
              className="blog-prose mt-7"
              dangerouslySetInnerHTML={{ __html: html }}
            />

            {/* Native <details> FAQ */}
            {post.faq && post.faq.length > 0 ? (
              <section className="mt-10 pt-6 border-t border-[#EFEFED]" aria-labelledby="faq-heading">
                <h2 id="faq-heading" className="text-base sm:text-lg font-bold text-[#1A1A1A] mb-4">
                  よくある質問
                </h2>
                <div className="space-y-2.5">
                  {post.faq.map((item, idx) => (
                    <details key={idx} className="bw-disclosure">
                      <summary>Q. {item.q}</summary>
                      <div className="px-5 pb-4 text-sm leading-relaxed text-[#4B5563]">
                        {item.a}
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Author Box */}
            <div className="mt-10 border-t border-[#E5E5E0] pt-6">
              <p className="text-xs font-bold text-[#767676] mb-3">この記事を書いた人</p>
              <div className="flex flex-col sm:flex-row items-start gap-4 bg-[#FAFAF8] border border-[#E5E5E0] rounded-[4px] p-4">
                <KohaiAvatar size={64} />
                <div className="min-w-0">
                  <p className="font-bold text-sm text-[#1A1A1A]">
                    {SITE_CONFIG.authorName}
                    <span className="ml-2 text-xs font-normal text-[#767676]">
                      （BookWorm 編集部）
                    </span>
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">
                    {SITE_CONFIG.authorBio}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-4 text-xs font-bold">
                    <Link href="/about" className="text-[#1E3A5F] hover:underline">
                      編集方針・未購入本ポリシー »
                    </Link>
                    <a href={`${SITE_CONFIG.siteOrigin}/jp`} className="text-[#4B5563] hover:underline">
                      BookWorm 本館を見る ↗
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Related Articles */}
          {related.length > 0 ? (
            <section className="mt-7 bg-white border border-[#E5E5E0] rounded-[4px] p-5 sm:p-6" aria-labelledby="related-heading">
              <h2 id="related-heading" className="widget-heading">
                あわせて読みたい記事
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {related.map((rp) => (
                  <PostCard key={rp.slug} post={rp} />
                ))}
              </div>
            </section>
          ) : null}
        </div>

        {/* Right Sidebar with Sticky Article TOC */}
        <BlogSidebar allPosts={allPosts} toc={toc} currentSlug={post.slug} />
      </div>
    </div>
  );
}
