import Link from 'next/link';
import { CATEGORIES, SITE_CONFIG } from '@/lib/site-config';
import { KohaiAvatar } from './KohaiAvatar';

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-[#E6E0D5] bg-[#FAF8F4] text-[#4A443D]">
      <div className="mx-auto max-w-[1140px] px-4 sm:px-6 py-12 grid gap-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-3.5 mb-3.5">
            <KohaiAvatar size={48} />
            <div>
              <p className="text-[10px] tracking-[0.2em] uppercase text-[#9A6B42] font-semibold">
                BOOKWORM JOURNAL
              </p>
              <p className="font-serif font-bold text-base text-[#24201C]">
                {SITE_CONFIG.blogName}
              </p>
            </div>
          </div>
          <p className="text-xs leading-[1.85] text-[#6E665C]">
            意識高い系のキラキラ自己啓発はクソだと思うSEが、名著の一次情報と論文だけで「明日の仕事をすこし軽くする視点」を書いているブログです。記事内には楽天アフィリエイトやGoogleアドセンスなどの広告リンクを含みます。
          </p>
        </div>

        <div className="md:col-span-3 md:col-start-7">
          <h2 className="font-serif text-xs font-bold tracking-[0.12em] text-[#24201C] mb-3.5">
            CATEGORY
          </h2>
          <ul className="space-y-2.5 text-xs text-[#6E665C]">
            {Object.values(CATEGORIES).map((cat) => (
              <li key={cat.id}>
                <Link
                  href={`/category/${cat.id}`}
                  className="hover:text-[#9A6B42] transition-colors"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <h2 className="font-serif text-xs font-bold tracking-[0.12em] text-[#24201C] mb-3.5">
            INFORMATION
          </h2>
          <ul className="space-y-2.5 text-xs text-[#6E665C]">
            <li>
              <Link href="/about" className="hover:text-[#9A6B42] transition-colors">
                プロフィール・編集方針
              </Link>
            </li>
            <li>
              <a
                href={`${SITE_CONFIG.siteOrigin}/jp`}
                className="hover:text-[#9A6B42] transition-colors"
              >
                BookWorm 本館（青空文庫）
              </a>
            </li>
            <li>
              <a
                href={`${SITE_CONFIG.siteOrigin}/privacy`}
                className="hover:text-[#9A6B42] transition-colors"
              >
                プライバシーポリシー
              </a>
            </li>
            <li>
              <a
                href={`${SITE_CONFIG.siteOrigin}/contact`}
                className="hover:text-[#9A6B42] transition-colors"
              >
                お問い合わせ
              </a>
            </li>
            <li>
              <a href="/blog/rss.xml" className="hover:text-[#9A6B42] transition-colors">
                RSS フィード
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#E8E3D9] py-5 text-center text-[11px] tracking-[0.06em] text-[#8A8176]">
        © {new Date().getFullYear()} {SITE_CONFIG.blogName} — BookWorm
      </div>
    </footer>
  );
}
