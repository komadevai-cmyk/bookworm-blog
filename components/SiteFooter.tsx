'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CATEGORIES, SITE_CONFIG } from '@/lib/site-config';
import { KohaiAvatar } from './KohaiAvatar';

interface SiteFooterProps {
  basketballSlugs?: string[];
}

export function SiteFooter({ basketballSlugs = [] }: SiteFooterProps) {
  const rawPathname = usePathname() || '';
  const pathname = rawPathname.replace(/^\/blog(?=\/|$)/, '') || '/';
  const slugSegment = pathname.replace(/^\/+|\/+$/g, '');
  const isBasketball =
    pathname === '/category/basketball' ||
    pathname.startsWith('/category/basketball/') ||
    (slugSegment !== '' && !slugSegment.includes('/') && basketballSlugs.includes(slugSegment));

  return (
    <footer
      className={
        isBasketball
          ? 'mt-0 border-t border-white/10 bg-[#070B12] text-slate-300'
          : 'mt-20 border-t border-[#E6E0D5] bg-[#FAF8F4] text-[#4A443D]'
      }
    >
      <div className="mx-auto max-w-[1140px] px-4 sm:px-6 py-12 grid gap-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-3.5 mb-3.5">
            <KohaiAvatar size={48} className={isBasketball ? 'border-[#F97316]/70' : ''} />
            <div>
              <p
                className={`text-[10px] tracking-[0.2em] uppercase font-semibold ${
                  isBasketball ? 'font-sport text-[#FB923C]' : 'text-[#9A6B42]'
                }`}
              >
                {isBasketball ? 'HOOPPICK // COURT EDITION' : 'BOOKWORM JOURNAL'}
              </p>
              <p
                className={`font-bold text-base ${
                  isBasketball ? 'font-sans text-white' : 'font-serif text-[#24201C]'
                }`}
              >
                {SITE_CONFIG.blogName}
              </p>
            </div>
          </div>
          <p
            className={`text-xs leading-[1.85] ${
              isBasketball ? 'text-slate-400' : 'text-[#6E665C]'
            }`}
          >
            意識高い系のキラキラ自己啓発はクソだと思うSEが、名著の一次情報と論文だけで「明日の仕事をすこし軽くする視点」と、趣味のバスケ・NBAギアの選び方を本音で書いているブログです。Amazonのアソシエイトとして、不細工ハーフ後輩のブログ（BookWorm）は適格販売により収入を得ています。記事内には楽天アフィリエイト・もしもアフィリエイト・Googleアドセンスなどの広告リンクを含みます。
          </p>
        </div>

        <div className="md:col-span-3 md:col-start-7">
          <h2
            className={`text-xs font-bold tracking-[0.12em] mb-3.5 ${
              isBasketball ? 'font-sport text-white' : 'font-serif text-[#24201C]'
            }`}
          >
            CATEGORY
          </h2>
          <ul
            className={`space-y-2.5 text-xs ${
              isBasketball ? 'text-slate-400' : 'text-[#6E665C]'
            }`}
          >
            {Object.values(CATEGORIES).map((cat) => (
              <li key={cat.id}>
                <Link
                  href={`/category/${cat.id}`}
                  className={
                    isBasketball
                      ? 'hover:text-[#FB923C] transition-colors'
                      : 'hover:text-[#9A6B42] transition-colors'
                  }
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <h2
            className={`text-xs font-bold tracking-[0.12em] mb-3.5 ${
              isBasketball ? 'font-sport text-white' : 'font-serif text-[#24201C]'
            }`}
          >
            INFORMATION
          </h2>
          <ul
            className={`space-y-2.5 text-xs ${
              isBasketball ? 'text-slate-400' : 'text-[#6E665C]'
            }`}
          >
            <li>
              <Link
                href="/about"
                className={
                  isBasketball
                    ? 'hover:text-[#FB923C] transition-colors'
                    : 'hover:text-[#9A6B42] transition-colors'
                }
              >
                プロフィール・編集方針
              </Link>
            </li>
            <li>
              <a
                href={`${SITE_CONFIG.siteOrigin}/jp`}
                className={
                  isBasketball
                    ? 'hover:text-[#FB923C] transition-colors'
                    : 'hover:text-[#9A6B42] transition-colors'
                }
              >
                BookWorm 本館（青空文庫）
              </a>
            </li>
            <li>
              <a
                href={`${SITE_CONFIG.siteOrigin}/privacy`}
                className={
                  isBasketball
                    ? 'hover:text-[#FB923C] transition-colors'
                    : 'hover:text-[#9A6B42] transition-colors'
                }
              >
                プライバシーポリシー
              </a>
            </li>
            <li>
              <a
                href={`${SITE_CONFIG.siteOrigin}/contact`}
                className={
                  isBasketball
                    ? 'hover:text-[#FB923C] transition-colors'
                    : 'hover:text-[#9A6B42] transition-colors'
                }
              >
                お問い合わせ
              </a>
            </li>
            <li>
              <a
                href="/blog/rss.xml"
                className={
                  isBasketball
                    ? 'hover:text-[#FB923C] transition-colors'
                    : 'hover:text-[#9A6B42] transition-colors'
                }
              >
                RSS フィード
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div
        className={`border-t py-5 text-center text-[11px] tracking-[0.06em] ${
          isBasketball
            ? 'border-white/10 text-slate-500'
            : 'border-[#E8E3D9] text-[#8A8176]'
        }`}
      >
        © {new Date().getFullYear()} {SITE_CONFIG.blogName} — BookWorm
      </div>
    </footer>
  );
}
