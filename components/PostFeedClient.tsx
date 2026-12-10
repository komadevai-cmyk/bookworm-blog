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
    { id: 'all', label: 'すべて' },
    ...Object.values(CATEGORIES).map((c) => ({ id: c.id, label: c.shortName })),
  ];

  const visible = activeTab === 'all' ? posts : posts.filter((p) => p.category === activeTab);

  return (
    <section aria-label="記事一覧">
      {/* Editorial Section Header + Refined Underlined Tabs */}
      <div className="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E5DFD3] pb-3">
        <div>
          <p className="text-[10px] tracking-[0.22em] uppercase text-[#9A6B42] font-semibold">
            LATEST JOURNAL
          </p>
          <h2 className="font-serif text-xl font-bold text-[#24201C] mt-0.5">
            最新の記事一覧
          </h2>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-[#24201C] text-[#FAF8F4]'
                    : 'bg-white border border-[#E5DFD3] text-[#5A534A] hover:border-[#9A6B42] hover:text-[#24201C]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stylish 2-Column Editorial Magazine Card Grid */}
      <div className="grid gap-6 sm:grid-cols-2">
        {visible.map((post) => (
          <article
            key={post.slug}
            className="group flex flex-col overflow-hidden rounded-xl border border-[#E8E3D9] bg-white shadow-[0_2px_12px_rgba(36,32,28,0.03)] hover:shadow-[0_8px_24px_rgba(36,32,28,0.07)] transition-all duration-300"
          >
            <Link href={`/${post.slug}`} className="block relative aspect-[16/9] overflow-hidden bg-[#F5F2EC] border-b border-[#EFEBE3]">
              <img
                src={post.eyecatch}
                alt={post.eyecatchAlt || post.title}
                width={1200}
                height={675}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </Link>

            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#8A8176]">
                <span className="font-medium text-[#9A6B42]">
                  {post.isPillar ? '保存版まとめ' : post.categoryName}
                </span>
                <time dateTime={post.publishedAt}>{post.publishedLabel}</time>
              </div>

              <h3 className="mt-2 font-serif text-[16px] font-bold leading-[1.52] text-[#24201C] group-hover:text-[#9A6B42] transition-colors">
                <Link href={`/${post.slug}`}>{post.title}</Link>
              </h3>

              <p className="mt-2.5 text-xs leading-[1.8] text-[#665F56] line-clamp-2">
                {post.description}
              </p>

              <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-[#F2EEE6] text-[11px] text-[#8A8176]">
                <span className="truncate">{post.bookTitle}</span>
                <span className="shrink-0">約{post.readingMinutes}分</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
