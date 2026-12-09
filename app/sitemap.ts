import type { MetadataRoute } from 'next';
import { CATEGORIES, canonicalBlogUrl } from '@/lib/site-config';
import { getAllPosts } from '@/lib/posts';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: canonicalBlogUrl('/'),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: canonicalBlogUrl('/about'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    ...Object.keys(CATEGORIES).map((cat) => ({
      url: canonicalBlogUrl(`/category/${cat}`),
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.75,
    })),
  ];

  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: canonicalBlogUrl(`/${post.slug}`),
    lastModified: new Date(post.updatedAt || post.publishedAt || now.toISOString()),
    changeFrequency: 'weekly',
    priority: post.isPillar ? 0.95 : 0.85,
  }));

  return [...staticEntries, ...postEntries];
}
