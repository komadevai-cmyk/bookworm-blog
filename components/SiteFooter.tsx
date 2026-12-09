import Link from 'next/link';
import { CATEGORIES, SITE_CONFIG } from '@/lib/site-config';
import { KohaiAvatar } from './KohaiAvatar';

export function SiteFooter() {
  return (
    <footer className="mt-14 border-t border-[#E0E0DA] bg-white text-[#333333]">
      <div className="mx-auto max-w-[1100px] px-4 py-10 grid gap-8 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <KohaiAvatar size={44} />
            <div>
              <p className="font-serif font-bold text-sm text-[#1A1A1A]">
                {SITE_CONFIG.blogName}
              </p>
              <p className="text-[11px] text-[#767676]">BookWorm 公式読書・仕事術ブログ</p>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-[#555555]">
            名著の公開一次情報・国立国会図書館書誌・査読論文をもとに、仕事・習慣・人間関係の現実解を整理する個人目線の書評ブログです。当ブログは楽天アフィリエイトおよびGoogleアドセンス等の広告プログラムに参加しています。
          </p>
        </div>

        <div>
          <h2 className="text-xs font-bold text-[#1E3A5F] border-b border-[#E5E5E0] pb-1.5 mb-3">
            カテゴリ一覧
          </h2>
          <ul className="space-y-2 text-xs text-[#444444]">
            {Object.values(CATEGORIES).map((cat) => (
              <li key={cat.id}>
                <Link
                  href={`/category/${cat.id}`}
                  className="hover:text-[#1E3A5F] hover:underline"
                >
                  ▸ {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-bold text-[#1E3A5F] border-b border-[#E5E5E0] pb-1.5 mb-3">
            インフォメーション
          </h2>
          <ul className="space-y-2 text-xs text-[#444444]">
            <li>
              <Link href="/about" className="hover:text-[#1E3A5F] hover:underline">
                ▸ プロフィール・編集方針・免責事項
              </Link>
            </li>
            <li>
              <a
                href={`${SITE_CONFIG.siteOrigin}/jp`}
                className="hover:text-[#1E3A5F] hover:underline"
              >
                ▸ BookWorm 本館（青空文庫・行単位精読）
              </a>
            </li>
            <li>
              <a
                href={`${SITE_CONFIG.siteOrigin}/privacy`}
                className="hover:text-[#1E3A5F] hover:underline"
              >
                ▸ プライバシーポリシー
              </a>
            </li>
            <li>
              <a
                href={`${SITE_CONFIG.siteOrigin}/contact`}
                className="hover:text-[#1E3A5F] hover:underline"
              >
                ▸ お問い合わせ
              </a>
            </li>
            <li>
              <a href="/blog/rss.xml" className="hover:text-[#1E3A5F] hover:underline">
                ▸ RSS フィード
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="bg-[#1E3A5F] text-white/80 py-3.5 text-center text-[11px]">
        © {new Date().getFullYear()} {SITE_CONFIG.blogName} / BookWorm
      </div>
    </footer>
  );
}
