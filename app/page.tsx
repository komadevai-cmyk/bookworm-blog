import Link from 'next/link';
import { CATEGORIES, SITE_CONFIG, canonicalBlogUrl } from '@/lib/site-config';
import { getAllPosts } from '@/lib/posts';
import { KohaiAvatar } from '@/components/KohaiAvatar';
import { PostCard } from '@/components/PostCard';

export const dynamic = 'force-static';

export default function BlogHomePage() {
  const posts = getAllPosts();
  const pillarPosts = posts.filter((p) => p.isPillar);
  const regularPosts = posts.filter((p) => !p.isPillar);
  const featured = pillarPosts[0] || posts[0] || null;
  const gridPosts = featured ? posts.filter((p) => p.slug !== featured.slug) : posts;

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
    <div className="mx-auto max-w-5xl px-4 py-7 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd) }}
      />

      {/* Character Hero Banner */}
      <section className="rounded-2xl border border-bw-border bg-white p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
          <KohaiAvatar size={76} className="shrink-0" />
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-bw-parchment px-3 py-0.5 text-xs font-extrabold text-bw-ink mb-2">
              BookWorm 公式ブログ
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-bw-ink leading-tight">
              {SITE_CONFIG.blogName}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-bw-inkSoft leading-relaxed">
              名著やビジネス書の「結局、明日の職場で何を削って何をやるの？」を、キラキラ自己啓発アレルギーの後輩目線＋一次研究だけで本音整理するブログです。
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
              <span className="rounded-md bg-slate-100 px-2.5 py-1 text-slate-700">
                📚 1冊＝1決定版
              </span>
              <span className="rounded-md bg-slate-100 px-2.5 py-1 text-slate-700">
                🔬 NDL書誌・査読論文ベース
              </span>
              <span className="rounded-md bg-slate-100 px-2.5 py-1 text-slate-700">
                🙅 買わなくていい人はハッキリ止める
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured / Pillar Pick */}
      {featured ? (
        <section className="mt-8" aria-labelledby="featured-heading">
          <div className="flex items-center justify-between mb-3">
            <h2 id="featured-heading" className="text-lg font-extrabold text-bw-ink">
              まずはここから（注目の一本）
            </h2>
            <span className="text-xs font-bold text-bw-muted">
              全{posts.length}記事公開中
            </span>
          </div>
          <article className="overflow-hidden rounded-2xl border border-bw-border bg-white shadow-sm grid md:grid-cols-12">
            <Link
              href={`/${featured.slug}`}
              className="md:col-span-7 block aspect-[16/9] md:aspect-auto bg-slate-900 overflow-hidden"
            >
              <img
                src={featured.eyecatch}
                alt={featured.eyecatchAlt || featured.title}
                width={1200}
                height={675}
                fetchPriority="high"
                className="h-full w-full object-cover hover:scale-[1.02] transition-transform duration-300"
              />
            </Link>
            <div className="md:col-span-5 p-5 sm:p-6 flex flex-col justify-center">
              <span className="inline-block w-fit rounded-full bg-bw-navy px-2.5 py-0.5 text-xs font-extrabold text-white mb-2.5">
                {featured.isPillar ? '保存版まとめガイド' : 'おすすめ決定版'}
              </span>
              <h3 className="text-xl font-extrabold leading-snug text-bw-ink">
                <Link href={`/${featured.slug}`} className="hover:text-bw-navy transition-colors">
                  {featured.title}
                </Link>
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-bw-inkSoft">
                {featured.description}
              </p>
              <div className="mt-4 rounded-xl bg-bw-parchment/70 px-3.5 py-2.5 text-xs font-bold text-bw-ink">
                💬 後輩のひと言：「{featured.kohaiLeadQuote}」
              </div>
              <div className="mt-4">
                <Link
                  href={`/${featured.slug}`}
                  className="inline-flex items-center gap-1 rounded-xl bg-bw-ink px-4 py-2 text-sm font-extrabold text-bw-paper hover:bg-bw-navy transition-colors"
                >
                  この記事を読む →
                </Link>
              </div>
            </div>
          </article>
        </section>
      ) : null}

      {/* Latest Articles Grid */}
      <section className="mt-10" aria-labelledby="latest-heading">
        <div className="flex items-center justify-between mb-4">
          <h2 id="latest-heading" className="text-lg sm:text-xl font-extrabold text-bw-ink">
            新着・名著の実践記事
          </h2>
          <span className="text-xs text-bw-muted">{regularPosts.length}冊の決定版</span>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {gridPosts.map((post, idx) => (
            <PostCard key={post.slug} post={post} priority={idx === 0 && !featured} />
          ))}
        </div>
      </section>

      {/* Category Hubs */}
      <section className="mt-12" aria-labelledby="cat-heading">
        <h2 id="cat-heading" className="text-lg sm:text-xl font-extrabold text-bw-ink mb-4">
          悩み別カテゴリから探す
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Object.values(CATEGORIES).map((cat) => {
            const count = posts.filter((p) => p.category === cat.id).length;
            return (
              <Link
                key={cat.id}
                href={`/category/${cat.id}`}
                className="group rounded-2xl border border-bw-border bg-white p-4 hover:border-bw-navy hover:shadow-sm transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: cat.accent }}
                  />
                  <h3 className="flex-1 font-extrabold text-sm text-bw-ink group-hover:text-bw-navy">
                    {cat.name}
                  </h3>
                  <span className="text-xs font-bold text-bw-muted">{count}本</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-bw-inkSoft">{cat.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* BookWorm Main Platform Cross-Link */}
      <section className="mt-12 rounded-2xl border border-bw-ink/20 bg-bw-ink px-5 py-6 sm:px-7 text-bw-paper flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold text-bw-lime tracking-wide">
            BOOKWORM 本館のご案内
          </p>
          <h2 className="mt-1 text-lg sm:text-xl font-extrabold">
            夏目漱石・太宰治・芥川龍之介の名作を、1行ずつ精読・考察しませんか？
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-bw-paper/80 leading-relaxed">
            BookWorm 本館では、青空文庫のパブリックドメイン名作を行単位の注釈・考察つきで無料公開しています。
          </p>
        </div>
        <a
          href={`${SITE_CONFIG.siteOrigin}/jp`}
          className="shrink-0 inline-flex items-center justify-center rounded-xl bg-bw-lime px-5 py-3 text-sm font-extrabold text-bw-ink hover:brightness-95 transition"
        >
          BookWorm 本館を開く →
        </a>
      </section>
    </div>
  );
}
