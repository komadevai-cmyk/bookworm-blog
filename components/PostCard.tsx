import Link from 'next/link';
import { formatJpDate, getCategoryMeta, type BlogPost } from '@/lib/posts';

interface PostCardProps {
  post: BlogPost;
  priority?: boolean;
}

export function PostCard({ post, priority = false }: PostCardProps) {
  const cat = getCategoryMeta(post.category);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-bw-border bg-white shadow-sm hover:shadow-md transition-shadow">
      <Link href={`/${post.slug}`} className="block relative aspect-[16/9] overflow-hidden bg-slate-900">
        <img
          src={post.eyecatch}
          alt={post.eyecatchAlt || post.title}
          width={1200}
          height={675}
          fetchPriority={priority ? 'high' : undefined}
          loading={priority ? undefined : 'lazy'}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <span
          className="absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[0.72rem] font-extrabold text-white shadow"
          style={{ backgroundColor: cat.accent }}
        >
          {post.isPillar ? '保存版まとめ' : cat.shortName}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-2 flex items-center gap-2 text-xs text-bw-muted">
          <time dateTime={post.publishedAt}>{formatJpDate(post.publishedAt)}</time>
          <span>・</span>
          <span>約{post.readingMinutes}分</span>
        </div>

        <h3 className="text-base sm:text-[1.06rem] font-extrabold leading-snug text-bw-ink group-hover:text-bw-navy transition-colors">
          <Link href={`/${post.slug}`} className="focus:outline-none focus-visible:underline">
            {post.title}
          </Link>
        </h3>

        <p className="mt-2.5 text-sm leading-relaxed text-bw-inkSoft line-clamp-3">
          {post.description}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-bw-border/60 text-xs">
          <span className="truncate font-bold text-bw-navy">📕 {post.bookTitle}</span>
          <span className="shrink-0 font-bold text-bw-ink group-hover:translate-x-0.5 transition-transform">
            読む →
          </span>
        </div>
      </div>
    </article>
  );
}
