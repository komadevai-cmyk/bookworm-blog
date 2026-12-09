import Link from 'next/link';
import { formatJpDate, getCategoryMeta, type BlogPost } from '@/lib/posts';

interface PostCardProps {
  post: BlogPost;
  priority?: boolean;
}

export function PostCard({ post, priority = false }: PostCardProps) {
  const cat = getCategoryMeta(post.category);

  return (
    <article className="group flex flex-col overflow-hidden rounded-[4px] border border-[#E5E5E0] bg-white hover:border-[#CBD5E1] transition-colors">
      <Link href={`/${post.slug}`} className="block relative aspect-[16/9] overflow-hidden bg-[#F4EFE6]">
        <img
          src={post.eyecatch}
          alt={post.eyecatchAlt || post.title}
          width={1200}
          height={675}
          fetchPriority={priority ? 'high' : undefined}
          loading={priority ? undefined : 'lazy'}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <span
          className="absolute top-0 left-0 px-2 py-0.5 text-[11px] font-bold text-white"
          style={{ backgroundColor: cat.accent }}
        >
          {post.isPillar ? 'まとめ' : cat.shortName}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="mb-1.5 flex items-center gap-2 text-[11px] text-[#767676]">
          <time dateTime={post.publishedAt}>{formatJpDate(post.publishedAt)}</time>
        </div>

        <h3 className="text-sm sm:text-[15px] font-bold leading-snug text-[#1A1A1A] group-hover:text-[#1E3A5F] group-hover:underline line-clamp-3">
          <Link href={`/${post.slug}`}>{post.title}</Link>
        </h3>
      </div>
    </article>
  );
}
