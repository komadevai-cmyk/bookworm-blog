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
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_CONFIG.siteOrigin}/icon.png`,
      },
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
    <div className="mx-auto max-w-[1140px] px-4 sm:px-6 py-7 sm:py-10">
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
      <nav aria-label="パンくずリスト" className="mb-5 text-xs text-[#8A8176] flex flex-wrap items-center gap-1.5">
        <Link href="/" className="hover:text-[#9A6B42] transition-colors">
          ホーム
        </Link>
        <span aria-hidden="true">/</span>
        <Link href={`/category/${cat.id}`} className="hover:text-[#9A6B42] transition-colors">
          {cat.name}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#5A534A] truncate max-w-[260px] sm:max-w-md">{post.bookTitle}</span>
      </nav>

      {/* Stylish 2-Column Editorial Article Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_310px] gap-9 items-start">
        <div className="min-w-0">
          <article className="rounded-2xl border border-[#E8E3D9] bg-white p-5 sm:p-9 shadow-[0_2px_14px_rgba(36,32,28,0.03)]">
            {/* Category label + dates */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <Link
                href={`/category/${cat.id}`}
                className="rounded-full bg-[#FAF5EC] border border-[#E6D7BE] px-3 py-0.5 font-bold text-[#9A6B42]"
              >
                {cat.name}
              </Link>
              <time dateTime={post.publishedAt} className="text-[#8A8176]">
                公開：{formatJpDate(post.publishedAt)}
              </time>
              {post.updatedAt && post.updatedAt !== post.publishedAt ? (
                <time dateTime={post.updatedAt} className="text-[#8A8176]">
                  ／ 更新：{formatJpDate(post.updatedAt)}
                </time>
              ) : null}
              <span className="text-[#8A8176]">・約{post.readingMinutes}分</span>
            </div>

            {/* Single H1 */}
            <h1 className="mt-4 font-serif text-[clamp(1.4rem,1.1rem+1.45vw,1.95rem)] font-bold leading-[1.45] text-[#24201C]">
              {post.title}
            </h1>

            {/* Quiet PR & topic/book reference line */}
            <div className="mt-3.5 pb-4 border-b border-[#EFEBE3] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E665C]">
              <span>
                {post.category === 'basketball'
                  ? 'テーマ：'
                  : post.category === 'zatsudan'
                  ? 'コラム：'
                  : '取り上げる本：'}
                <strong className="text-[#24201C]">{post.bookTitle}</strong>
                {post.bookAuthor ? `（${post.bookAuthor}）` : ''}
              </span>
              <span className="text-[11px] text-[#9A9084]">※本記事はプロモーションを含みます</span>
            </div>

            {/* Editorial 1200x675 Cover */}
            <figure className="mt-6 overflow-hidden rounded-xl border border-[#E8E3D9] bg-[#ECE7DD]">
              <img
                src={post.eyecatch}
                alt={post.eyecatchAlt || post.title}
                width={1200}
                height={675}
                fetchPriority="high"
                className="w-full h-auto block"
              />
            </figure>

            {/* Cat Speech Bubble */}
            <div className="mt-7 flex items-start gap-4">
              <div className="flex flex-col items-center shrink-0">
                <KohaiAvatar size={58} />
                <span className="mt-1.5 text-[10px] text-[#8A8176] font-medium">後輩</span>
              </div>
              <div className="kohai-bubble flex-1 px-4 py-3.5 text-sm leading-[1.85] text-[#2B2621]">
                {post.kohaiLeadQuote}
              </div>
            </div>

            {/* Native collapsible TOC */}
            {toc.length >= 2 ? (
              <details className="bw-disclosure mt-7" open>
                <summary>この記事の目次</summary>
                <ol className="px-6 pb-4 pt-1 space-y-2 text-[13px] text-[#5A534A] list-decimal list-inside">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`} className="hover:text-[#9A6B42] transition-colors">
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </details>
            ) : null}

            {/* Main Prose */}
            <div
              className="blog-prose mt-8"
              dangerouslySetInnerHTML={{ __html: html }}
            />

            {/* Native <details> FAQ */}
            {post.faq && post.faq.length > 0 ? (
              <section className="mt-12 pt-7 border-t border-[#EFEBE3]" aria-labelledby="faq-heading">
                <h2 id="faq-heading" className="font-serif text-lg font-bold text-[#24201C] mb-4">
                  よくある質問
                </h2>
                <div className="space-y-3">
                  {post.faq.map((item, idx) => (
                    <details key={idx} className="bw-disclosure">
                      <summary>Q. {item.q}</summary>
                      <div className="px-5 pb-4 text-sm leading-relaxed text-[#5A534A]">
                        {item.a}
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Author Box */}
            <div className="mt-12 border-t border-[#EFEBE3] pt-7">
              <p className="text-[11px] tracking-[0.12em] uppercase text-[#9A6B42] font-bold mb-3">
                WRITTEN BY
              </p>
              <div className="flex flex-col sm:flex-row items-start gap-4 rounded-xl border border-[#E8E3D9] bg-[#FAF8F4] p-5">
                <KohaiAvatar size={68} />
                <div className="min-w-0">
                  <p className="font-serif font-bold text-base text-[#24201C]">
                    {SITE_CONFIG.authorName}
                    <span className="ml-2 font-sans text-xs font-normal text-[#8A8176]">
                      SE・読書メモ書き
                    </span>
                  </p>
                  <p className="mt-2 text-xs leading-[1.85] text-[#5A534A]">
                    {SITE_CONFIG.authorBio}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-4 text-xs font-medium">
                    <Link href="/about" className="text-[#9A6B42] hover:underline">
                      編集方針・未購入本ポリシー →
                    </Link>
                    <a href={`${SITE_CONFIG.siteOrigin}/jp`} className="text-[#5A534A] hover:underline">
                      BookWorm 本館を見る ↗
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Related Articles */}
          {related.length > 0 ? (
            <section className="mt-9" aria-labelledby="related-heading">
              <h2 id="related-heading" className="widget-heading">
                あわせて読みたい記事
              </h2>
              <div className="grid gap-5 sm:grid-cols-2">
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
