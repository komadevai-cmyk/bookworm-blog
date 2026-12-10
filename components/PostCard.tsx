import Link from 'next/link';
import { formatJpDate, getCategoryMeta, getCleanCoverPhoto, type BlogPost } from '@/lib/posts';

interface PostCardProps {
  post: BlogPost;
  priority?: boolean;
}

export function PostCard({ post, priority = false }: PostCardProps) {
  const cat = getCategoryMeta(post.category);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#E8E3D9] bg-white shadow-[0_2px_10px_rgba(36,32,28,0.03)] hover:shadow-[0_6px_20px_rgba(36,32,28,0.07)] transition-all">
      <Link href={`/${post.slug}`} className="block relative aspect-[16/9] overflow-hidden bg-[#F5F2EC] border-b border-[#EFEBE3]">
        <img
          src={getCleanCoverPhoto(post)}
          alt={post.eyecatchAlt || post.title}
          width={1200}
          height={675}
          fetchPriority={priority ? 'high' : undefined}
          loading={priority ? undefined : 'lazy'}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] text-[#8A8176]">
          <span className="font-medium text-[#9A6B42]">
            {post.isPillar ? '保存版まとめ' : cat.shortName}
          </span>
          <time dateTime={post.publishedAt}>{formatJpDate(post.publishedAt)}</time>
        </div>

        <h3 className="font-serif text-sm sm:text-[15px] font-bold leading-snug text-[#24201C] group-hover:text-[#9A6B42] transition-colors line-clamp-3">
          <Link href={`/${post.slug}`}>{post.title}</Link>
        </h3>
      </div>
    </article>
  );
}
