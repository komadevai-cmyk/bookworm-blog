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
        name: 'BookWorm',
        item: `${SITE_CONFIG.siteOrigin}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: SITE_CONFIG.blogName,
        item: canonicalBlogUrl('/'),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: cat.name,
        item: canonicalBlogUrl(`/category/${cat.id}`),
      },
      {
        '@type': 'ListItem',
        position: 4,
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
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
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
      <nav aria-label="パンくずリスト" className="mb-4 text-xs text-bw-muted flex flex-wrap items-center gap-1.5">
        <a href={`${SITE_CONFIG.siteOrigin}/`} className="hover:underline">
          BookWorm
        </a>
        <span aria-hidden="true">/</span>
        <Link href="/" className="hover:underline">
          ブログ
        </Link>
        <span aria-hidden="true">/</span>
        <Link href={`/category/${cat.id}`} className="hover:underline font-bold text-bw-navy">
          {cat.name}
        </Link>
      </nav>

      <article className="rounded-2xl border border-bw-border bg-white p-5 sm:p-8 shadow-sm">
        {/* Category & meta */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link
            href={`/category/${cat.id}`}
            className="rounded-full px-2.5 py-0.5 font-extrabold text-white"
            style={{ backgroundColor: cat.accent }}
          >
            {cat.name}
          </Link>
          <span className="rounded-full bg-bw-parchment px-2.5 py-0.5 font-bold text-bw-ink">
            対象：{post.targetAudience}
          </span>
          <time dateTime={post.publishedAt} className="text-bw-muted">
            公開：{formatJpDate(post.publishedAt)}
          </time>
          {post.updatedAt && post.updatedAt !== post.publishedAt ? (
            <time dateTime={post.updatedAt} className="text-bw-muted">
              （更新：{formatJpDate(post.updatedAt)}）
            </time>
          ) : null}
          <span className="text-bw-muted">・約{post.readingMinutes}分</span>
        </div>

        {/* Single H1 */}
        <h1 className="mt-3.5 text-[clamp(1.45rem,1.1rem+1.6vw,2.05rem)] font-extrabold leading-[1.36] text-bw-ink">
          {post.title}
        </h1>

        {/* Book reference badge */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-bw-inkSoft bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2">
          <span className="font-extrabold text-bw-navy">📕 扱う名著：</span>
          <span className="font-bold">{post.bookTitle}</span>
          {post.bookAuthor ? <span className="text-bw-muted">（{post.bookAuthor}）</span> : null}
          <span className="ml-auto text-[0.7rem] text-bw-muted">※記事内にPR・アフィリエイトリンクを含みます</span>
        </div>

        {/* Discover 1200x675 LCP Eyecatch */}
        <figure className="mt-5 overflow-hidden rounded-xl border border-bw-border bg-slate-900">
          <img
            src={post.eyecatch}
            alt={post.eyecatchAlt || post.title}
            width={1200}
            height={675}
            fetchPriority="high"
            className="w-full h-auto block"
          />
        </figure>

        {/* 不細工ハーフ後輩の冒頭吹き出し */}
        <div className="mt-6 flex items-start gap-3.5 rounded-2xl bg-bw-parchment/75 border border-bw-border p-4">
          <KohaiAvatar size={52} className="shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-bw-navy mb-1">{SITE_CONFIG.authorName} の本音メモ</p>
            <p className="text-sm sm:text-[0.95rem] font-bold leading-relaxed text-bw-ink">
              「{post.kohaiLeadQuote}」
            </p>
          </div>
        </div>

        {/* Native collapsible TOC */}
        {toc.length >= 2 ? (
          <details className="bw-disclosure mt-6" open>
            <summary>この記事の目次（{toc.length}項目）</summary>
            <ol className="px-6 pb-4 pt-1 space-y-2 text-sm text-bw-inkSoft list-decimal list-inside">
              {toc.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className="hover:text-bw-navy hover:underline font-medium">
                    {item.text}
                  </a>
                </li>
              ))}
            </ol>
          </details>
        ) : null}

        {/* Main Article Prose */}
        <div
          className="blog-prose mt-7"
          dangerouslySetInnerHTML={{ __html: html }}
        />

        {/* Optional Native <details> FAQ */}
        {post.faq && post.faq.length > 0 ? (
          <section className="mt-10 pt-6 border-t border-bw-border" aria-labelledby="faq-heading">
            <h2 id="faq-heading" className="text-lg font-extrabold text-bw-ink mb-4">
              よくある質問（後輩の率直回答）
            </h2>
            <div className="space-y-3">
              {post.faq.map((item, idx) => (
                <details key={idx} className="bw-disclosure">
                  <summary>{item.q}</summary>
                  <div className="px-5 pb-4 text-sm leading-relaxed text-bw-inkSoft">
                    {item.a}
                  </div>
                </details>
              ))}
            </div>
          </section>
        ) : null}

        {/* Primary Sources */}
        {post.sources && post.sources.length > 0 ? (
          <section className="mt-8 rounded-xl bg-slate-50 border border-slate-200 p-4">
            <h2 className="text-xs font-extrabold text-slate-700 mb-2">
              確認した公開書誌・一次研究ソース
            </h2>
            <ul className="space-y-1 text-xs text-slate-600 list-disc list-inside">
              {post.sources.map((src, i) => (
                <li key={i}>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-700 hover:underline break-all"
                  >
                    {src.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {/* Author Box */}
        <aside className="mt-10 rounded-2xl border border-bw-border bg-bw-paper p-5 flex flex-col sm:flex-row items-start gap-4">
          <KohaiAvatar size={64} className="shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-bw-muted">この記事を書いた人</p>
            <p className="text-base font-extrabold text-bw-ink mt-0.5">
              {SITE_CONFIG.authorName}
              <span className="ml-2 text-xs font-bold text-bw-navy">{SITE_CONFIG.authorRole}</span>
            </p>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-bw-inkSoft">
              {SITE_CONFIG.authorBio}
            </p>
            <div className="mt-3 flex flex-wrap gap-3 text-xs font-bold">
              <Link href="/about" className="text-bw-navy hover:underline">
                編集方針・未購入本ポリシーを読む →
              </Link>
              <a href={`${SITE_CONFIG.siteOrigin}/jp`} className="text-bw-ink hover:underline">
                BookWorm 本館で名作を読む →
              </a>
            </div>
          </div>
        </aside>
      </article>

      {/* Related Posts Grid (guarantees zero orphan articles) */}
      {related.length > 0 ? (
        <section className="mt-10" aria-labelledby="related-heading">
          <h2 id="related-heading" className="text-lg font-extrabold text-bw-ink mb-4">
            あわせて読みたい名著の実践記事
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {related.map((rp) => (
              <PostCard key={rp.slug} post={rp} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
