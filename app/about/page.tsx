import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_CONFIG, canonicalBlogUrl } from '@/lib/site-config';
import { getAllPosts } from '@/lib/posts';
import { KohaiAvatar } from '@/components/KohaiAvatar';
import { BlogSidebar } from '@/components/BlogSidebar';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'このブログについて',
  description:
    '意識高い系のキラキラ自己啓発はクソだと思うSEが書いている「不細工ハーフ後輩のブログ」の自己紹介と、記事の書き方・広告表記について。',
  alternates: { canonical: canonicalBlogUrl('/about') },
};

export default function AboutPage() {
  const allPosts = getAllPosts();

  return (
    <div className="mx-auto max-w-[1140px] px-4 sm:px-6 py-7 sm:py-10">
      <nav aria-label="パンくずリスト" className="mb-5 text-xs text-[#8A8176] flex items-center gap-1.5">
        <Link href="/" className="hover:text-[#9A6B42] transition-colors">ホーム</Link>
        <span>/</span>
        <span className="text-[#24201C] font-medium">このブログについて</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_310px] gap-9 items-start">
        <article className="rounded-2xl border border-[#E8E3D9] bg-white p-6 sm:p-9 shadow-[0_2px_14px_rgba(36,32,28,0.03)] blog-prose">
          <div className="flex items-center gap-4 pb-6 border-b border-[#EFEBE3]">
            <KohaiAvatar size={76} />
            <div>
              <p className="text-[11px] tracking-[0.14em] uppercase text-[#9A6B42] font-bold">
                PROFILE
              </p>
              <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#24201C] mt-0.5">
                {SITE_CONFIG.authorName}
              </h1>
              <p className="text-xs text-[#8A8176] mt-0.5">SE ／ 読書・仕事術・バスケ・雑談のメモ帳</p>
            </div>
          </div>

          <p>
            どうも、<strong>不細工ハーフ後輩</strong>です。普段はSEをやっています。
          </p>
          <p>
            正直、世の中に溢れている「朝4時に起きて自分と向き合おう！」「感謝ノートで人生が変わる！」みたいな意識高い系のキラキラ自己啓発がどうしても無理で、読むたびに「いや平日の21時にそんな体力残ってないだろ…」と思ってしまいます。
          </p>
          <p>
            とはいえ仕事は毎日しんどいし、残業も減らしたいし、頼まれごとを断れずに詰むこともある。なのでこのブログでは、根性論や精神論はいったん全部放り投げて、<strong>名著の公開されている一次情報と、心理学・睡眠学などの論文だけ</strong>を材料に、「明日の仕事をすこしでも軽くする現実的なやり方」を本音で書き留めています。
          </p>
          <p>
            あと、仕事の話ばかりだと息が詰まるので、趣味の <strong>バスケ・NBA関連</strong>（観戦環境・バッシュ・ミニバスギア・ユニフォーム選び）と、SEのゆるい <strong>雑談</strong> も同じブログにまとめて置いています。
          </p>

          <h2>記事を書くときに決めていること</h2>
          <ul>
            <li>
              <strong>読んでいない本は、読んだフリをしない</strong>：手元にない本について書くときは、版元が公開している目次や書誌情報・関連論文で確認できる範囲だけでまとめ、未購入であることもそのまま書いています。架空の体験談やそれっぽい口コミは作りません。
            </li>
            <li>
              <strong>買わなくていいなら、ちゃんと止める</strong>：どの記事でも「わざわざ本を買ってまで読む価値がある人」と「今は記事のやり方だけ試せば十分な人」を普通に書き分けています。
            </li>
            <li>
              <strong>平日のヘトヘトな夜でも使える話だけ書く</strong>：理想論の完璧スケジュールより、「予定が崩れた日に最低限これだけやればOK」という現実ラインを優先しています。
            </li>
          </ul>

          <h2>BookWorm との関係</h2>
          <p>
            このブログは、青空文庫の名作を1行ずつ読める読書サイト{' '}
            <a href={`${SITE_CONFIG.mainSiteOrigin}/jp`}>BookWorm</a> の中でやっているブログコーナーです。ビジネス書で仕事の余白を作ったあと、息抜きに漱石や太宰を読むのもわりと悪くないので、気が向いたら本館ものぞいてみてください。
          </p>

          <h2>広告・リンクについて</h2>
          <p>
            Amazonのアソシエイトとして、不細工ハーフ後輩のブログ（BookWorm）は適格販売により収入を得ています。また、当ブログでは楽天アフィリエイト・もしもアフィリエイト・Google AdSense などの広告プログラムを利用しています。紹介しているリンクから購入・登録いただくと紹介料が入る仕組みですが、本代やサイト維持費に回しています。
          </p>

          <h2>連絡先・プライバシーポリシー</h2>
          <p>
            書誌情報の誤りや記事内容についての連絡は{' '}
            <a href={`${SITE_CONFIG.mainSiteOrigin}/contact`}>お問い合わせフォーム</a>{' '}
            からどうぞ。個人情報の扱いは{' '}
            <a href={`${SITE_CONFIG.mainSiteOrigin}/privacy`}>プライバシーポリシー</a>{' '}
            に記載しています。
          </p>
        </article>

        <BlogSidebar allPosts={allPosts} />
      </div>
    </div>
  );
}
