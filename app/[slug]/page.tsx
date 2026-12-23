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
import { BasketballArticleSidebar } from '@/components/BasketballArticleSidebar';
import { ArticleYouTubeBanner } from '@/components/ArticleYouTubeBanner';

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
  const { html, toc, hasInlineFaq } = prepareArticleBody(post.bodyHtml);
  const related = getRelatedPosts(post, 4);
  const canonicalUrl = canonicalBlogUrl(`/${post.slug}`);
  const ogImage = `${SITE_CONFIG.siteOrigin}${post.eyecatch}`;
  const toIsoJst = (d: string) => (/^\d{4}-\d{2}-\d{2}$/.test(d || '') ? `${d}T09:00:00+09:00` : d);

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    image: [ogImage],
    datePublished: toIsoJst(post.publishedAt),
    dateModified: toIsoJst(post.updatedAt || post.publishedAt),
    inLanguage: 'ja',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    author: {
      '@type': 'Person',
      name: SITE_CONFIG.authorName,
      jobTitle: 'システムエンジニア・読書＆バスケ編集者',
      url: canonicalBlogUrl('/about'),
      sameAs: [
        'https://x.com/HOOPPICK_com',
        'https://www.youtube.com/@HoopPick-com',
        'https://www.youtube.com/@bookwormlit',
      ],
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.brandParent,
      url: SITE_CONFIG.mainSiteOrigin,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_CONFIG.mainSiteOrigin}/icon.png`,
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

  const isBasketball = post.category === 'basketball';
  const hasPromoLinks = /rakuten\.co\.jp|moshimo\.com|amazon\.co\.jp|a8\.net|bw-multimall-bar|bw-audible-cta|bw-vod-cta/i.test(
    post.bodyHtml || ''
  );
  const basketballPosts = isBasketball
    ? allPosts
        .filter((p) => p.category === 'basketball')
        .map(({ slug: s, title, bookTitle, tags }) => ({ slug: s, title, bookTitle, tags: tags || [] }))
    : [];

  if (isBasketball) {
    return (
      <div className="relative bg-[#0B1120] text-slate-100 overflow-x-clip">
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

        {/* Subtle Arena Spotlight & Court Lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[440px] overflow-hidden"
        >
          <div className="absolute -top-28 right-[-8%] w-[520px] h-[520px] rounded-full bg-[#F97316]/12 blur-[120px]" />
          <div className="absolute top-12 left-[-8%] w-[400px] h-[400px] rounded-full bg-sky-500/8 blur-[120px]" />
        </div>

        <div className="relative mx-auto max-w-[1160px] px-4 sm:px-6 pt-6 pb-16 sm:pt-9 sm:pb-20">
          {/* Dark Breadcrumb + Hub Return Pill */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="パンくずリスト"
              className="text-xs text-slate-400 flex flex-wrap items-center gap-1.5"
            >
              <Link href="/" className="hover:text-[#FB923C] transition-colors">
                ホーム
              </Link>
              <span aria-hidden="true" className="text-slate-600">/</span>
              <Link href="/category/basketball" className="hover:text-[#FB923C] transition-colors">
                {cat.name}
              </Link>
              <span aria-hidden="true" className="text-slate-600">/</span>
              <span className="text-slate-200 truncate max-w-[260px] sm:max-w-md">
                {post.bookTitle}
              </span>
            </nav>

            <Link
              href="/category/basketball"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F97316]/40 bg-[#F97316]/12 px-3 py-1 text-[11px] font-bold text-[#FB923C] hover:bg-[#F97316] hover:text-[#0B1120] transition-colors"
            >
              ← バスケ・NBAハブへ
            </Link>
          </div>

          {/* 2-Column Sporty Dark Arena Article Layout (stretch right column so sticky TOC tracks full article height) */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_310px] gap-8">
            <div className="min-w-0">
              <article className="overflow-hidden rounded-2xl border border-white/10 shadow-[0_14px_42px_rgba(0,0,0,0.45)]">
                {/* Upper Sporty Dark Arena Header + Cover + Cat Quote + TOC */}
                <div className="bg-[#111827] p-5 sm:p-8">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs">
                    <Link
                      href="/category/basketball"
                      className="rounded-full bg-[#F97316] px-3 py-0.5 font-extrabold text-[#0B1120] hover:bg-[#FB923C] transition-colors"
                    >
                      {cat.name}
                    </Link>
                    <span className="font-sport text-[11px] tracking-[0.14em] uppercase text-[#FB923C] font-bold">
                      HOOPPICK GUIDE
                    </span>
                    <time dateTime={post.publishedAt} className="text-slate-400">
                      公開：{formatJpDate(post.publishedAt)}
                    </time>
                    {post.updatedAt && post.updatedAt !== post.publishedAt ? (
                      <time dateTime={post.updatedAt} className="text-slate-400">
                        ／ 更新：{formatJpDate(post.updatedAt)}
                      </time>
                    ) : null}
                    <span className="text-slate-400">・約{post.readingMinutes}分</span>
                  </div>

                  <h1 className="mt-4 font-sans text-[clamp(1.38rem,1.08rem+1.45vw,1.95rem)] font-black leading-[1.38] tracking-tight text-white">
                    {post.title}
                  </h1>

                  <div className="mt-3.5 pb-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <span>
                      テーマ：<strong className="text-slate-100">{post.bookTitle}</strong>
                    </span>
                    <span className="text-[11px] text-slate-400">※本記事はプロモーションを含みます</span>
                  </div>

                  {/* Sporty 1200x675 Cover */}
                  <figure className="mt-6 overflow-hidden rounded-xl border border-white/10 bg-[#0F172A]">
                    <img
                      src={post.eyecatch}
                      alt={post.eyecatchAlt || post.title}
                      width={1200}
                      height={675}
                      fetchPriority="high"
                      className="w-full h-auto block"
                    />
                  </figure>

                  {/* Dark Arena Cat Speech Bubble */}
                  <div className="mt-7 flex items-start gap-4">
                    <div className="flex flex-col items-center shrink-0">
                      <KohaiAvatar size={56} className="border-[#F97316]/80" />
                      <span className="mt-1.5 text-[10px] text-slate-400 font-semibold">後輩</span>
                    </div>
                    <div className="kohai-bubble-dark flex-1 px-4 py-3.5 text-sm leading-[1.85] text-slate-200">
                      {post.kohaiLeadQuote}
                    </div>
                  </div>

                  {/* Dark Collapsible TOC */}
                  {toc.length >= 2 ? (
                    <details className="bw-disclosure-dark mt-7" open>
                      <summary>この記事の目次</summary>
                      <ol className="px-6 pb-4 pt-1 space-y-2 text-[13px] text-slate-300 list-decimal list-inside">
                        {toc.map((item) => (
                          <li key={item.id}>
                            <a href={`#${item.id}`} className="hover:text-[#FB923C] transition-colors">
                              {item.text}
                            </a>
                          </li>
                        ))}
                      </ol>
                    </details>
                  ) : null}
                </div>

                {/* High-Contrast Light Reading Sheet (keeps inline Rakuten cards & comparison tables crisp & legible) */}
                <div
                  className="bg-white text-[#1F2937] border-t-4 border-t-[#F97316] p-5 sm:p-9"
                  style={{ colorScheme: 'only light' }}
                >
                  <div
                    className="blog-prose blog-prose-sport"
                    dangerouslySetInnerHTML={{ __html: html }}
                  />

                  {post.faq && post.faq.length > 0 && !hasInlineFaq ? (
                    <section className="mt-12 pt-7 border-t border-slate-200" aria-labelledby="faq-heading">
                      <h2 id="faq-heading" className="font-sans text-lg font-extrabold text-[#0F172A] mb-4">
                        よくある質問
                      </h2>
                      <div className="space-y-3">
                        {post.faq.map((item, idx) => (
                          <details key={idx} className="bw-disclosure">
                            <summary>Q. {item.q}</summary>
                            <div className="px-5 pb-4 text-sm leading-relaxed text-[#475569]">
                              {item.a}
                            </div>
                          </details>
                        ))}
                      </div>
                    </section>
                  ) : null}
                </div>

                {/* Lower Sporty Dark Arena Author & Community Footer */}
                <div className="bg-[#111827] border-t border-white/10 p-5 sm:p-8">
                  {post.tags && post.tags.length > 0 ? (
                    <div className="mb-6 flex flex-wrap items-center gap-2" aria-label="記事タグ">
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-[11px] font-semibold text-slate-300"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  <p className="font-sport text-[11px] tracking-[0.18em] uppercase text-[#FB923C] font-bold mb-3">
                    WRITTEN BY // HOOPPICK
                  </p>
                  <div className="flex flex-col sm:flex-row items-start gap-4 rounded-xl border border-white/10 bg-[#0F172A] p-5">
                    <KohaiAvatar size={64} className="border-[#F97316]/80" />
                    <div className="min-w-0">
                      <p className="font-sans font-extrabold text-base text-white">
                        {SITE_CONFIG.authorName}
                        <span className="ml-2 text-xs font-normal text-slate-400">
                          SE・バスケ＆NBAギア検証
                        </span>
                      </p>
                      <p className="mt-2 text-xs leading-[1.85] text-slate-300">
                        NBA観戦環境・屋外＆屋内バッシュ・ミニバス育成ギアまで、公式仕様と実売条件をベースに後悔しない選び方を整理しています。
                      </p>
                      <div className="mt-3.5 flex flex-wrap gap-2.5 text-xs font-bold">
                        <Link
                          href="/category/basketball"
                          className="inline-flex items-center rounded-full bg-[#F97316] px-3.5 py-1.5 text-[#0B1120] hover:bg-[#FB923C] transition-colors"
                        >
                          バスケ・NBA記事一覧へ →
                        </Link>
                        <a
                          href="https://www.youtube.com/@HoopPick-com"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-slate-200 hover:border-[#F97316] hover:text-[#FB923C] transition-colors"
                        >
                          ▶ YouTubeを見る ↗
                        </a>
                        <a
                          href="https://x.com/HOOPPICK_com"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-slate-200 hover:border-[#F97316] hover:text-[#FB923C] transition-colors"
                        >
                          X @HOOPPICK_com ↗
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              {/* Sporty Dark Related Basketball Articles */}
              {related.length > 0 ? (
                <section className="mt-10" aria-labelledby="related-heading">
                  <div className="mb-4 flex items-center gap-2.5">
                    <span className="inline-block w-1 h-5 rounded-full bg-[#F97316]" />
                    <h2
                      id="related-heading"
                      className="font-sport text-lg tracking-[0.06em] uppercase text-white"
                    >
                      RELATED GEAR &amp; GUIDES
                    </h2>
                    <span className="text-xs text-slate-400">あわせて読みたいバスケ記事</span>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    {related.map((rp) => (
                      <article
                        key={rp.slug}
                        className="sport-card group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111827] hover:border-[#F97316]/60 shadow-[0_6px_22px_rgba(0,0,0,0.3)] transition-all"
                      >
                        <div className="aspect-[16/9] w-full overflow-hidden bg-[#0F172A] border-b border-white/5">
                          <img
                            src={rp.eyecatch}
                            alt={rp.eyecatchAlt || rp.title}
                            width={1200}
                            height={675}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                          />
                        </div>
                        <div className="p-4 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                              <span className="font-sport tracking-[0.1em] uppercase font-bold text-[#FB923C]">
                                {getCategoryMeta(rp.category).shortName}
                              </span>
                              <time dateTime={rp.publishedAt}>{formatJpDate(rp.publishedAt)}</time>
                            </div>
                            <h3 className="mt-2 text-[14.5px] font-bold leading-[1.48] text-slate-50 group-hover:text-[#FB923C] transition-colors line-clamp-2">
                              <Link href={`/${rp.slug}`} className="card-link">
                                {rp.title}
                              </Link>
                            </h3>
                          </div>
                          <p className="mt-3 pt-2.5 border-t border-white/[0.07] text-[11px] text-slate-400 truncate">
                            {rp.bookTitle}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              ) : null}
            </div>

            {/* Right Dark Arena Basketball Sidebar with Sticky TOC */}
            <BasketballArticleSidebar
              basketballPosts={basketballPosts}
              toc={toc}
              currentSlug={post.slug}
            />
          </div>
        </div>
      </div>
    );
  }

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

      {/* Stylish 2-Column Editorial Article Layout (stretch right column so sticky TOC tracks full article height) */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_310px] gap-9">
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
                  : post.category === 'reading-pillar'
                  ? '特集：'
                  : '取り上げる本：'}
                <strong className="text-[#24201C]">{post.bookTitle}</strong>
                {post.bookAuthor && post.category !== 'reading-pillar' && post.category !== 'zatsudan'
                  ? `（${post.bookAuthor}）`
                  : ''}
              </span>
              {hasPromoLinks ? (
                <span className="text-[11px] text-[#9A9084]">※本記事はプロモーションを含みます</span>
              ) : null}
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

            {/* YouTube Video Version Box (Head of Article) */}
            {post.youtubeVideo?.id ? (
              <ArticleYouTubeBanner video={post.youtubeVideo} articleTitle={post.title} />
            ) : null}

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

            {/* Native <details> FAQ (skip duplicate if bodyHtml already renders よくある質問) */}
            {post.faq && post.faq.length > 0 && !hasInlineFaq ? (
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

            {/* Clean Article Tags */}
            {post.tags && post.tags.length > 0 ? (
              <div className="mt-10 pt-5 border-t border-[#EFEBE3] flex flex-wrap items-center gap-2" aria-label="記事タグ">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center rounded-full border border-[#E6E0D5] bg-[#FAF8F4] px-3 py-1 text-[11px] font-medium text-[#5A534A]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            ) : null}

            {/* Author Box */}
            <div className="mt-8 border-t border-[#EFEBE3] pt-7">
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
                    <a href={`${SITE_CONFIG.mainSiteOrigin}/jp`} className="text-[#5A534A] hover:underline">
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
