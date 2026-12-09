import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_CONFIG, canonicalBlogUrl } from '@/lib/site-config';
import { getAllPosts } from '@/lib/posts';
import { KohaiAvatar } from '@/components/KohaiAvatar';
import { BlogSidebar } from '@/components/BlogSidebar';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'プロフィール・編集方針',
  description:
    'BookWorm公式「不細工ハーフ後輩のブログ」の運営者プロフィール、編集方針、未購入本の誠実表記ポリシー、広告・アフィリエイト表記。',
  alternates: { canonical: canonicalBlogUrl('/about') },
};

export default function AboutPage() {
  const allPosts = getAllPosts();

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-6 sm:py-8">
      <nav aria-label="パンくずリスト" className="mb-4 text-xs text-[#6B7280] flex items-center gap-1.5">
        <Link href="/" className="hover:text-[#1E3A5F] hover:underline">ホーム</Link>
        <span>›</span>
        <span className="text-[#333333] font-bold">プロフィール・編集方針</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-7 items-start">
        <article className="bg-white border border-[#E5E5E0] rounded-[4px] p-6 sm:p-8 blog-prose">
          <div className="flex items-center gap-4 pb-5 border-b border-[#EFEFED]">
            <KohaiAvatar size={72} />
            <div>
              <p className="text-xs font-bold text-[#1E3A5F]">BookWorm 公式ブログ</p>
              <h1 className="text-xl sm:text-2xl font-bold text-[#1A1A1A] mt-0.5">
                {SITE_CONFIG.blogName}について
              </h1>
            </div>
          </div>

          <p>
            「{SITE_CONFIG.blogName}」は、行単位の文学考察プラットフォーム{' '}
            <a href={`${SITE_CONFIG.siteOrigin}/jp`}>BookWorm</a> が運営する、名著・ビジネス書の実践メモブログです。
          </p>
          <p>
            「気合で解決しろ」「朝4時に起きろ」といったキラキラ自己啓発ではなく、<strong>名著の公開一次情報・国立国会図書館書誌・査読済み学術研究</strong>をベースに、「明日の職場で何を削って、最初の15分で何を変えるか」を等身大の後輩目線で整理しています。
          </p>

          <h2>3つの編集ポリシー（読者への約束）</h2>
          <ol>
            <li>
              <strong>未購入本は「読んだフリ」を一切しない</strong>：版元公式の公開目次・国立国会図書館書誌・一次研究で確認できる範囲のみを根拠とし、未購入の書籍については記事内で正直に明記します。架空の読者口コミや体験談は作成しません。
            </li>
            <li>
              <strong>買わなくていい人はハッキリ止める</strong>：すべての記事で「原典を買う価値がある人／今は買わなくていい人」を正直に線引きします。
            </li>
            <li>
              <strong>1冊＝1決定版で深く整理する</strong>：同じ本を水増し量産せず、1冊につき1本の決定版と悩み別まとめガイドで、迷わず実践できる構成を守ります。
            </li>
          </ol>

          <h2>広告・アフィリエイト表記</h2>
          <p>
            当ブログは、楽天アフィリエイトおよび Google AdSense 等の広告プログラムに参加しています。記事内の書籍紹介リンク経由で商品をご購入いただいた場合、適格販売により紹介料を得ることがあります。
          </p>

          <h2>運営・お問い合わせ</h2>
          <p>
            記事内容の訂正依頼や書誌情報のご指摘は{' '}
            <a href={`${SITE_CONFIG.siteOrigin}/contact`}>BookWorm お問い合わせ窓口</a>{' '}
            よりご連絡ください。プライバシーポリシーは{' '}
            <a href={`${SITE_CONFIG.siteOrigin}/privacy`}>BookWorm プライバシーポリシー</a>{' '}
            に準拠します。
          </p>
        </article>

        <BlogSidebar allPosts={allPosts} />
      </div>
    </div>
  );
}
