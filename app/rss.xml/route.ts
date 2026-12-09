import { NextResponse } from 'next/server';
import { getAllPosts } from '@/lib/posts';
import { SITE_CONFIG, canonicalBlogUrl } from '@/lib/site-config';

export const dynamic = 'force-static';

function escapeXml(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function GET() {
  const posts = getAllPosts().slice(0, 30);
  const items = posts
    .map((p) => {
      const link = canonicalBlogUrl(`/${p.slug}`);
      const pubDate = new Date(p.publishedAt || '2026-12-09').toUTCString();
      return `    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(p.description)}</description>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_CONFIG.fullTitle)}</title>
    <link>${escapeXml(canonicalBlogUrl('/'))}</link>
    <description>${escapeXml(SITE_CONFIG.description)}</description>
    <language>ja</language>
    <atom:link href="${escapeXml(canonicalBlogUrl('/rss.xml'))}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
