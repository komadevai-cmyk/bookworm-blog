import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { CATEGORIES, type CategoryMeta } from './site-config';

export interface FaqItem {
  q: string;
  a: string;
}

export interface SourceRef {
  label: string;
  url: string;
}

export interface TocItem {
  id: string;
  text: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  bookTitle: string;
  bookAuthor: string;
  isbn?: string;
  ownedStatus: 'not_yet_reviewed' | 'partially_reviewed_old_edition' | 'reviewed';
  category: string;
  targetAudience: string;
  tags: string[];
  thumbTemplate?: string;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  eyecatch: string;
  eyecatchAlt: string;
  featured?: boolean;
  isPillar?: boolean;
  kohaiLeadQuote: string;
  bodyHtml: string;
  faq?: FaqItem[];
  sources?: SourceRef[];
  legacyBloggerUrl?: string;
}

const POSTS_DIR = path.join(process.cwd(), 'content', 'posts');
const PUBLIC_DIR = path.join(process.cwd(), 'public');
const ASSET_HASH_CACHE = new Map<string, string>();

function withAssetVersion(assetUrl: string): string {
  if (!assetUrl || !assetUrl.startsWith('/blog/images/') || assetUrl.includes('?v=')) {
    return assetUrl;
  }
  const cached = ASSET_HASH_CACHE.get(assetUrl);
  if (cached) return cached;
  const relPath = assetUrl.replace(/^\/blog\//, '');
  const diskPath = path.join(PUBLIC_DIR, relPath);
  try {
    if (fs.existsSync(diskPath)) {
      const hash8 = crypto.createHash('md5').update(fs.readFileSync(diskPath)).digest('hex').slice(0, 8);
      const versioned = `${assetUrl}?v=${hash8}`;
      ASSET_HASH_CACHE.set(assetUrl, versioned);
      return versioned;
    }
  } catch {
    // Fallback cleanly to unversioned URL
  }
  return assetUrl;
}

function stripTags(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

function stripLeadingNumbering(text: string): string {
  // Strip redundant numeric prefixes like "1. ", "1．", "① ", "1) ", "(1) ", "【1】"
  // so <ol class="list-decimal"> never renders "1. 1."
  return (
    text
      .replace(
        /^\s*(?:第\s*[0-9０-９]{1,2}\s*章[：:・\s]*|[0-9０-９]{1,2}\s*[.．、:：)）]\s*|[（(【]\s*[0-9０-９]{1,2}\s*[）)】]\s*|[①-⑳]\s*)/u,
        ''
      )
      .trim() || text
  );
}

/**
 * Extract <h2> headings from bodyHtml and inject stable id="sec-N" attributes
 * so the native <details> TOC jumps cleanly without mutating the source JSON.
 */
export function prepareArticleBody(rawHtml: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  let idx = 0;
  const html = rawHtml.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (match, attrs, inner) => {
    idx += 1;
    const rawText = stripTags(inner);
    if (!rawText) return match;
    const text = stripLeadingNumbering(rawText);
    const existingId = /\sid=["']([^"']+)["']/i.exec(attrs);
    const id = existingId ? existingId[1] : `sec-${idx}`;
    toc.push({ id, text });
    if (existingId) {
      return match;
    }
    return `<h2 id="${id}"${attrs}>${inner}</h2>`;
  });
  return { html, toc };
}

export function getAllPosts(): BlogPost[] {
  if (!fs.existsSync(POSTS_DIR)) {
    return [];
  }
  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.json'));
  const posts: BlogPost[] = [];
  for (const file of files) {
    try {
      const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf-8').replace(/^\uFEFF/, '');
      const parsed = JSON.parse(raw) as BlogPost;
      if (parsed && parsed.slug && parsed.title) {
        if (parsed.eyecatch) {
          parsed.eyecatch = withAssetVersion(parsed.eyecatch);
        }
        posts.push(parsed);
      }
    } catch {
      // Skip malformed files safely during build inspection
    }
  }
  return posts.sort((a, b) => {
    const da = Date.parse(b.publishedAt || '2026-01-01');
    const db = Date.parse(a.publishedAt || '2026-01-01');
    if (da !== db) return da - db;
    return a.slug.localeCompare(b.slug);
  });
}

export function getPostBySlug(slug: string): BlogPost | null {
  const all = getAllPosts();
  return all.find((p) => p.slug === slug) || null;
}

export function getPostsByCategory(category: string): BlogPost[] {
  return getAllPosts().filter((p) => p.category === category);
}

export function getCategoryMeta(category: string): CategoryMeta {
  return (
    CATEGORIES[category] || {
      id: category,
      name: '名著と仕事術',
      shortName: '記事',
      description: '名著から学ぶ仕事・キャリアの実践記事一覧。',
      accent: '#1E3A8A',
    }
  );
}

export function getRelatedPosts(current: BlogPost, limit = 4): BlogPost[] {
  const others = getAllPosts().filter((p) => p.slug !== current.slug);
  const scored = others.map((candidate) => {
    let score = 0;
    if (candidate.category === current.category) score += 5;
    if (candidate.isPillar) score += 3;
    const sharedTags = (candidate.tags || []).filter((t) => (current.tags || []).includes(t));
    score += sharedTags.length * 2;
    return { candidate, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((x) => x.candidate);
}

export function formatJpDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  if (!m) return iso;
  return `${m[1]}年${Number(m[2])}月${Number(m[3])}日`;
}

const EDITORIAL_BG_POOL = [
  '/blog/images/bg/bg-cafe.jpg',
  '/blog/images/bg/bg-thinking.jpg',
  '/blog/images/bg/bg-linen.jpg',
  '/blog/images/bg/bg-habits.jpg',
  '/blog/images/bg/bg-shelf.jpg',
  '/blog/images/bg/bg-evening.jpg',
];

const SLUG_COVER_OVERRIDES: Record<string, string> = {
  'work-books-7-guide': '/blog/images/bg/bg-cafe.jpg',
  'atomic-habits-procrastination': '/blog/images/bg/bg-habits.jpg',
  'zero-second-thinking-memo': '/blog/images/bg/bg-linen.jpg',
  'haisha-no-gaisen-career-recovery': '/blog/images/bg/bg-thinking.jpg',
  'influence-weapons-say-no': '/blog/images/bg/bg-evening.jpg',
  'science-backed-habits-guide': '/blog/images/bg/bg-shelf.jpg',
  'courage-to-be-disliked-boundaries': '/blog/images/bg/bg-cafe.jpg',
  'sleep-science-workday-recovery': '/blog/images/bg/bg-evening.jpg',
  'issue-driven-work-priority': '/blog/images/bg/bg-linen.jpg',
};

/**
 * ホームページの雑誌風モザイクや一覧カードでは文字被りのない自然な写真を使い、
 * カスタムアップロード画像や背景直接指定の記事はそのまま表示する。
 */
export function getCleanCoverPhoto(post: Pick<BlogPost, 'slug' | 'eyecatch' | 'category' | 'isPillar'>): string {
  return post.eyecatch || '/blog/images/bg/bg-cafe.jpg';
}
