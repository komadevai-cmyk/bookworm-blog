import type { Metadata } from 'next';
import Script from 'next/script';
import { SITE_CONFIG, canonicalBlogUrl } from '@/lib/site-config';
import { buildHeaderMenuData, getAllPosts } from '@/lib/posts';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteOrigin),
  title: {
    default: SITE_CONFIG.fullTitle,
    template: `%s｜${SITE_CONFIG.authorName}`,
  },
  description: SITE_CONFIG.description,
  icons: {
    icon: [
      { url: '/blog/images/kohai-cat.png?v=2', type: 'image/png', sizes: '400x400' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    apple: [{ url: '/blog/images/kohai-cat.png?v=2', type: 'image/png' }],
  },
  alternates: {
    canonical: canonicalBlogUrl(''),
    types: {
      'application/rss+xml': canonicalBlogUrl('/rss.xml'),
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'ja_JP',
    siteName: `${SITE_CONFIG.blogName}（${SITE_CONFIG.brandParent}）`,
    title: SITE_CONFIG.fullTitle,
    description: SITE_CONFIG.description,
    url: canonicalBlogUrl(''),
    images: [
      {
        url: '/blog/images/eyecatch/thumb-work-books-7-guide.png',
        width: 1200,
        height: 675,
        alt: SITE_CONFIG.fullTitle,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_CONFIG.fullTitle,
    description: SITE_CONFIG.description,
  },
  verification: {
    google: SITE_CONFIG.gscVerification,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const gaId = SITE_CONFIG.gaMeasurementId;
  const allPosts = getAllPosts();
  const basketballSlugs = allPosts
    .filter((p) => p.category === 'basketball')
    .map((p) => p.slug);
  const menuData = buildHeaderMenuData(allPosts);

  return (
    <html lang="ja">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700;800;900&family=Noto+Serif+JP:wght@600;700&family=Oswald:wght@600;700&display=swap"
          rel="stylesheet"
        />
        {/* BookWorm 共通 Google AdSense */}
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE_CONFIG.adsenseClient}`}
          crossOrigin="anonymous"
        />
        {/* 任意: 環境変数 NEXT_PUBLIC_GA_MEASUREMENT_ID が設定された時点でGA4自動有効化 */}
        {gaId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="bw-blog-ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`}
            </Script>
          </>
        ) : null}
      </head>
      <body className="min-h-screen flex flex-col bg-[#F7F5F0] text-[#24201C] antialiased">
        <SiteHeader basketballSlugs={basketballSlugs} menuData={menuData} />
        <main className="flex-1">{children}</main>
        <SiteFooter basketballSlugs={basketballSlugs} />
      </body>
    </html>
  );
}
