import Link from 'next/link';
import { CATEGORIES, SITE_CONFIG } from '@/lib/site-config';
import { KohaiAvatar } from './KohaiAvatar';

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-bw-border bg-bw-parchment/80 text-bw-ink">
      <div className="mx-auto max-w-5xl px-4 py-10 grid gap-8 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <KohaiAvatar size={42} />
            <div>
              <p className="font-extrabold text-sm text-bw-ink">{SITE_CONFIG.blogName}</p>
              <p className="text-xs text-bw-muted">BookWorm 公式ブログ</p>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-bw-inkSoft">
            名著の公開一次情報・国立国会図書館書誌・査読論文をもとに、仕事・習慣・人間関係の現実解を本音で整理しています。当ブログは楽天アフィリエイトおよびGoogleアドセンス等の広告プログラムに参加しています。
          </p>
        </div>

        <div>
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-bw-muted mb-3">
            カテゴリ
          </h2>
          <ul className="space-y-1.5 text-sm">
            {Object.values(CATEGORIES).map((cat) => (
              <li key={cat.id}>
                <Link
                  href={`/category/${cat.id}`}
                  className="text-bw-inkSoft hover:text-bw-navy hover:underline"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-bw-muted mb-3">
            BookWorm 関連リンク
          </h2>
          <ul className="space-y-1.5 text-sm">
            <li>
              <Link href="/about" className="text-bw-inkSoft hover:text-bw-navy hover:underline">
                編集方針・運営者・免責事項
              </Link>
            </li>
            <li>
              <a
                href={`${SITE_CONFIG.siteOrigin}/jp`}
                className="text-bw-inkSoft hover:text-bw-navy hover:underline"
              >
                BookWorm 本館（青空文庫・行単位精読）
              </a>
            </li>
            <li>
              <a
                href={`${SITE_CONFIG.siteOrigin}/privacy`}
                className="text-bw-inkSoft hover:text-bw-navy hover:underline"
              >
                プライバシーポリシー
              </a>
            </li>
            <li>
              <a
                href={`${SITE_CONFIG.siteOrigin}/contact`}
                className="text-bw-inkSoft hover:text-bw-navy hover:underline"
              >
                お問い合わせ
              </a>
            </li>
            <li>
              <a
                href="/blog/rss.xml"
                className="text-bw-inkSoft hover:text-bw-navy hover:underline"
              >
                RSS フィード
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-bw-border/70 py-4 text-center text-xs text-bw-muted">
        © {new Date().getFullYear()} BookWorm / {SITE_CONFIG.blogName}
      </div>
    </footer>
  );
}
