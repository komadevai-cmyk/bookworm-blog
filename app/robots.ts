import type { MetadataRoute } from 'next';
import { SITE_CONFIG, canonicalBlogUrl } from '@/lib/site-config';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/manage', '/manage/', '/api/manage/'],
      },
    ],
    sitemap: canonicalBlogUrl('/sitemap.xml'),
    host: SITE_CONFIG.siteOrigin,
  };
}
