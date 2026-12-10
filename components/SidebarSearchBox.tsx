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
      <div className="relative">
        <input
          id="blog-sidebar-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="書籍名・悩みで検索..."
          className="w-full rounded-full border border-[#DFD8CC] bg-[#FAF8F4] pl-4 pr-10 py-2.5 text-xs text-[#24201C] placeholder:text-[#9A9084] focus:border-[#9A6B42] focus:bg-white focus:outline-none transition-colors"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A8176]"
        >
          <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.7" />
          <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </div>

      {q ? (
        <div className="mt-3 border-t border-[#EFEBE3] pt-2.5">
          {matches.length > 0 ? (
            <ul className="space-y-2 text-xs">
              {matches.slice(0, 6).map((m) => (
                <li key={m.slug}>
                  <Link
                    href={`/${m.slug}`}
                    className="block text-[#24201C] hover:text-[#9A6B42] transition-colors leading-snug"
                  >
                    ・{m.title}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#8A8176]">「{query}」に一致する記事はありませんでした。</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
