'use client';

import { useState } from 'react';
import Link from 'next/link';

interface SearchPostItem {
  slug: string;
  title: string;
  bookTitle: string;
  tags: string[];
}

export function SidebarSearchBox({ posts }: { posts: SearchPostItem[] }) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const matches = q
    ? posts.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.bookTitle.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      )
    : [];

  return (
    <div>
      <label htmlFor="blog-sidebar-search" className="sr-only">
        キーワードで記事を検索
      </label>
      <div className="flex">
        <input
          id="blog-sidebar-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="書籍名・悩みで検索（例：睡眠、習慣）"
          className="w-full min-w-0 rounded-l-[3px] border border-[#D4D4CE] bg-[#FAFAF8] px-3 py-2 text-xs text-[#222222] placeholder:text-[#888888] focus:border-[#1E3A5F] focus:bg-white focus:outline-none"
        />
        <span className="inline-flex items-center rounded-r-[3px] border border-l-0 border-[#1E3A5F] bg-[#1E3A5F] px-3 text-xs font-bold text-white select-none">
          検索
        </span>
      </div>

      {q ? (
        <div className="mt-2.5 border-t border-[#EFEFED] pt-2">
          {matches.length > 0 ? (
            <ul className="space-y-2 text-xs">
              {matches.slice(0, 6).map((m) => (
                <li key={m.slug}>
                  <Link
                    href={`/${m.slug}`}
                    className="block text-[#1E3A5F] hover:underline leading-snug"
                  >
                    ▸ {m.title}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#767676]">「{query}」に一致する記事が見つかりませんでした。</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
