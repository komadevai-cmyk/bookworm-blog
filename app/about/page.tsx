import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_CONFIG, canonicalBlogUrl } from '@/lib/site-config';
import { KohaiAvatar } from '@/components/KohaiAvatar';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'このブログについて・編集方針',
  description:
    'BookWorm公式「不細工ハーフ後輩のブログ」の編集方針、一次研究・未購入本の誠実表記ポリシー、および広告・アフィリエイト表記について。',
  alternates: { canonical: canonicalBlogUrl('/about') },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <nav aria-label="パンくずリスト" className="mb-4 text-xs text-bw-muted flex items-center gap-1.5">
        <a href={`${SITE_CONFIG.siteOrigin}/`} className="hover:underline">BookWorm</a>
        <span>/</span>
        <Link href="/" className="hover:underline">ブログ</Link>
        <span>/</span>
        <span className="font-bold text-bw-ink">このブログについて</span>
      </nav>

      <article className="rounded-2xl border border-bw-border bg-white p-6 sm:p-8 shadow-sm blog-prose">
        <div className="flex items-center gap-4 mb-6">
          <KohaiAvatar size={72} className="shrink-0" />
          <div>
            <p className="text-xs font-extrabold text-bw-navy">BookWorm 公式ブログ</p>
            <h1 className="text-2xl font-extrabold text-bw-ink mt-0.5">{SITE_CONFIG.blogName}</h1>
          </div>
        </div>

        <p>
          「{SITE_CONFIG.blogName}」は、行単位の文学考察プラットフォーム{' '}
          <a href={`${SITE_CONFIG.siteOrigin}/jp`}>BookWorm</a> が運営する、名著・ビジネス書の実践特化ブログです。
        </p>
        <p>
          「気合で解決しろ」「朝4時に起きろ」といったキラキラ自己啓発ではなく、<strong>名著の公開一次情報・国立国会図書館書誌・査読済み学術研究</strong>をベースに、「明日の職場で何を削って、最初の15分で何を変えるか」を後輩目線の本音で整理しています。
        </p>

        <h2>3つの編集ポリシー（読者への約束）</h2>
        <ol className="list-decimal list-inside space-y-2.5 text-sm sm:text-base">
          <li>
            <strong>未購入本は「読んだフリ」を一切しない</strong>：版元公式の公開目次・国立国会図書館書誌・一次研究で確認できる範囲のみを根拠とし、未購入の書籍については記事内で明記します。架空の読者口コミや体験談は作成しません。
          </li>
          <li>
            <strong>買わなくていい人はハッキリ止める</strong>：すべての記事で「原典を買う価値がある人／今は買わなくていい人」を正直に線引きします。
          </li>
          <li>
            <strong>1冊＝1決定版で深く整理する</strong>：同じ本を水増し量産せず、1冊につき1本の決定版と、悩み別のまとめガイドで迷わず実践できる構成を守ります。
          </li>
        </ol>

        <h2>広告・アフィリエイト表記</h2>
        <p>
          当ブログは、楽天アフィリエイトおよび Google AdSense 等の広告プログラムに参加しています。記事内の書籍紹介リンク経由で商品をご購入いただいた場合、適格販売により紹介料を得ることがあります。収益は原典購入および一次調査の充実に充当します。
        </p>

        <h2>運営・お問い合わせ</h2>
        <p>
          記事内容の訂正依頼・書誌情報のご指摘・お問い合わせは、{' '}
          <a href={`${SITE_CONFIG.siteOrigin}/contact`}>BookWorm お問い合わせ窓口</a>{' '}
          よりご連絡ください。プライバシーポリシーは{' '}
          <a href={`${SITE_CONFIG.siteOrigin}/privacy`}>BookWorm プライバシーポリシー</a>{' '}
          に準拠します。
        </p>

        <div className="mt-8 pt-5 border-t border-bw-border">
          <Link href="/" className="text-sm font-extrabold text-bw-navy hover:underline">
            ← ブログ記事一覧へ戻る
          </Link>
        </div>
      </article>
    </div>
  );
}
