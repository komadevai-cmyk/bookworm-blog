'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CATEGORIES } from '@/lib/site-config';

export interface FeedPostItem {
  slug: string;
  title: string;
  description: string;
  bookTitle: string;
  category: string;
  categoryName: string;
  categoryAccent: string;
  publishedAt: string;
  publishedLabel: string;
  readingMinutes: number;
  eyecatch: string;
  eyecatchAlt: string;
  isPillar?: boolean;
}

export function PostFeedClient({ posts }: { posts: FeedPostItem[] }) {
  const [activeTab, setActiveTab] = useState<string>('all');
  const tabs = [
    { id: 'all', label: '新着すべて' },
    ...Object.values(CATEGORIES).map((c) => ({ id: c.id, label: c.shortName })),
  ];

  const visible = activeTab === 'all' ? posts : posts.filter((p) => p.category === activeTab);

  return (
    <section className="bg-white border border-[#E5E5E0] rounded-[4px]" aria-label="記事一覧">
      {/* Classic SWELL/WordPress category tab bar */}
      <div className="border-b border-[#E5E5E0] bg-[#FAFAF8] px-3 sm:px-5 pt-2.5 flex items-center gap-1 overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 px-3.5 py-2 text-xs sm:text-[13px] font-bold border-b-2 transition-colors ${
                isActive
                  ? 'border-[#1E3A5F] text-[#1E3A5F] bg-white rounded-t-[3px]'
                  : 'border-transparent text-[#666666] hover:text-[#1E3A5F]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Authentic Japanese horizontal blog list rows */}
      <div className="divide-y divide-[#EFEFED]">
        {visible.map((post, idx) => (
          <article key={post.slug} className="p-4 sm:p-5 hover:bg-[#FCFBF9] transition-colors">
            <Link
              href={`/${post.slug}`}
              className="group grid grid-cols-1 sm:grid-cols-[230px_minmax(0,1fr)] gap-3.5 sm:gap-5 items-start"
            >
              {/* Left 16:9 Thumbnail */}
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[3px] border border-[#E6E6E0] bg-[#F4EFE6]">
                <img
                  src={post.eyecatch}
                  alt={post.eyecatchAlt || post.title}
                  width={1200}
                  height={675}
                  fetchPriority={idx === 0 ? 'high' : undefined}
                  loading={idx === 0 ? undefined : 'lazy'}
                  className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <span
                  className="absolute top-0 left-0 px-2 py-0.5 text-[11px] font-bold text-white"
                  style={{ backgroundColor: post.categoryAccent }}
                >
                  {post.isPillar ? 'まとめ' : post.categoryName}
                </span>
              </div>

              {/* Right Post Info */}
              <div className="min-w-0 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#767676] mb-1.5">
                    <time dateTime={post.publishedAt}>{post.publishedLabel}</time>
                    <span>・</span>
                    <span>読了目安 約{post.readingMinutes}分</span>
                  </div>
                  <h2 className="text-[16px] sm:text-[17px] font-bold leading-[1.45] text-[#1A1A1A] group-hover:text-[#1E3A5F] group-hover:underline">
                    {post.title}
                  </h2>
                  <p className="mt-2 text-xs sm:text-[13px] leading-[1.7] text-[#555555] line-clamp-2">
                    {post.description}
                  </p>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-[#6B7280]">
                  <span className="truncate">書籍：{post.bookTitle}</span>
                  <span className="shrink-0 font-bold text-[#1E3A5F]">続きを読む »</span>
                </div>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
