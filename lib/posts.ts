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

export interface SidebarPostSummary {
  slug: string;
  title: string;
  bookTitle: string;
  tags: string[];
}

export interface PostYouTubeVideo {
  id: string;
  title: string;
  publishAt?: string;
  durationLabel?: string;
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
  youtubeVideo?: PostYouTubeVideo;
  bodyHtml: string;
  faq?: FaqItem[];
  sources?: SourceRef[];
  legacyBloggerUrl?: string;
}

const POSTS_DIR = path.join(process.cwd(), 'content', 'posts');
const PUBLIC_DIR = path.join(process.cwd(), 'public');
const ASSET_HASH_CACHE = new Map<string, string>();

function normalizeAssetPath(assetUrl: string): string {
  return assetUrl ? assetUrl.replace(/^\/blog(?=\/images\/)/, '') : assetUrl;
}

function withAssetVersion(assetUrl: string): string {
  const normalized = normalizeAssetPath(assetUrl);
  if (!normalized || !normalized.startsWith('/images/') || normalized.includes('?v=')) {
    return normalized;
  }
  const cached = ASSET_HASH_CACHE.get(normalized);
  if (cached) return cached;
  const relPath = normalized.replace(/^\/+/, '');
  const diskPath = path.join(PUBLIC_DIR, relPath);
  try {
    if (fs.existsSync(diskPath)) {
      const hash8 = crypto.createHash('md5').update(fs.readFileSync(diskPath)).digest('hex').slice(0, 8);
      const versioned = `${normalized}?v=${hash8}`;
      ASSET_HASH_CACHE.set(normalized, versioned);
      return versioned;
    }
  } catch {
    // Fallback cleanly to unversioned URL
  }
  return normalized;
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
export function prepareArticleBody(rawHtml: string): { html: string; toc: TocItem[]; hasInlineFaq: boolean } {
  let cleaned = rawHtml || '';

  // 0) Normalize legacy /blog/ internal paths & image srcs to root paths
  cleaned = cleaned
    .replace(/(href=["'])(?:https?:\/\/bookwormlit\.com)?\/blog\/(["'])/gi, '$1/$2')
    .replace(/(href=["'])(?:https?:\/\/bookwormlit\.com)?\/blog(["'])/gi, '$1/$2')
    .replace(/(href=["'])(?:https?:\/\/bookwormlit\.com)?\/blog\/([^"']+["'])/gi, '$1/$2')
    .replace(/(src=["'])(?:https?:\/\/bookwormlit\.com)?\/blog\/(images\/[^"']+["'])/gi, '$1/$2');

  // 1) Kill legacy duplicate Blogger hero cover images embedded inside bodyHtml
  cleaned = cleaned.replace(
    /<div[^>]*class=["'][^"']*separator[^"']*["'][^>]*>\s*(?:<a[^>]*>)?\s*<img[^>]+blogger\.googleusercontent\.com[^>]*>\s*(?:<\/a>)?\s*<\/div>/gi,
    ''
  );
  cleaned = cleaned.replace(/<p[^>]*>\s*<img[^>]+blogger\.googleusercontent\.com[^>]*>\s*<\/p>/gi, '');
  cleaned = cleaned.replace(/<img[^>]+blogger\.googleusercontent\.com[^>]*>/gi, '');

  // 2) Kill Double TOC: remove embedded inline TOC nav/div boxes when Next.js renders native TOC
  cleaned = cleaned.replace(
    /<nav[^>]*(?:aria-label=["'][^"']*目次[^"']*["']|class=["'][^"']*toc[^"']*["'])[^>]*>[\s\S]*?<\/nav>/gi,
    ''
  );
  cleaned = cleaned.replace(
    /<div[^>]*>\s*(?:<p[^>]*>)?\s*(?:<strong>)?\s*(?:📋\s*(?:本記事|この記事)の目次|📖\s*この記事の全体マップ|この記事の目次|本記事の目次)[\s\S]*?<\/(?:ol|ul)>\s*<\/div>/gi,
    ''
  );

  // 3) Fix 375px mobile clipping on legacy Rakuten flex cards
  cleaned = cleaned.replace(/(style=["'][^"']*display:\s*flex[^"']*)overflow:\s*hidden;?/gi, '$1flex-wrap:wrap;');

  // 4) Wrap bare non-Rakuten <table> tags in horizontal scroll container for 375px mobile safety
  cleaned = cleaned.replace(/<table(?![^>]*rakuten)([^>]*)>([\s\S]*?)<\/table>/gi, (match, attrs, inner, offset, fullStr) => {
    const before = fullStr.slice(Math.max(0, offset - 120), offset);
    if (/overflow-x:\s*auto|overflow-x-auto/i.test(before) || /afl\.rakuten\.co\.jp/i.test(inner)) {
      return match;
    }
    return `<div class="overflow-x-auto my-5"><table${attrs}>${inner}</table></div>`;
  });

  const hasInlineFaq = /<h2[^>]*>[^<]*(?:よくある質問|よくある疑問|FAQ)[^<]*<\/h2>/i.test(cleaned);

  const toc: TocItem[] = [];
  let idx = 0;
  const skipTocRe = /^(?:関連記事|あわせて読みたい|開示・出典|出典・開示|免責事項)/;
  const html = cleaned.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (match, attrs, inner) => {
    idx += 1;
    const rawText = stripTags(inner);
    if (!rawText) return match;
    const text = stripLeadingNumbering(rawText);
    const existingId = /\sid=["']([^"']+)["']/i.exec(attrs);
    const id = existingId ? existingId[1] : `sec-${idx}`;
    if (!skipTocRe.test(text)) {
      toc.push({ id, text });
    }
    // Strip hardcoded legacy Blogger navy border-left inline style so light/dark theme CSS controls H2 cleanly
    const cleanAttrs = attrs.replace(/border-left:\s*[^;"']+;?/gi, '').replace(/color:\s*#0f172a;?/gi, '');
    const hasTabIndex = /\stabindex=/i.test(cleanAttrs);
    const focusAttr = hasTabIndex ? '' : ' tabindex="-1"';
    if (existingId) {
      return `<h2${cleanAttrs}${focusAttr}>${inner}</h2>`;
    }
    return `<h2 id="${id}"${cleanAttrs}${focusAttr}>${inner}</h2>`;
  });
  return { html, toc, hasInlineFaq };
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

export type SportSubGenre = 'watching' | 'shoes' | 'minibus' | 'goods';

export const BASKETBALL_SUB_GENRES: { id: SportSubGenre; label: string; en: string; desc: string }[] = [
  { id: 'watching', label: '観戦環境・配信', en: 'WATCHING', desc: '配信比較・TV・プロジェクター' },
  { id: 'shoes', label: 'バッシュ・ギア', en: 'SHOES & GEAR', desc: '屋外/屋内バッシュ・リュック・ボール' },
  { id: 'minibus', label: 'ミニバス育成', en: 'MINIBUS', desc: 'ジュニア靴・栄養・体づくり' },
  { id: 'goods', label: 'ユニフォーム・グッズ', en: 'GOODS', desc: '正規品見分け方・八村・ギフト' },
];

export function classifyBasketballSubGenre(post: Pick<BlogPost, 'slug' | 'title' | 'bookTitle' | 'tags' | 'thumbTemplate'>): {
  id: SportSubGenre;
  label: string;
} {
  const tags = post.tags || [];
  if (post.thumbTemplate === 'basketball-minibus' || tags.includes('ミニバス育成')) {
    return { id: 'minibus', label: 'ミニバス育成' };
  }
  if (post.thumbTemplate === 'basketball-shoes' || tags.includes('バッシュ・ギア')) {
    return { id: 'shoes', label: 'バッシュ・ギア' };
  }
  if (post.thumbTemplate === 'basketball-goods' || tags.includes('ユニフォーム・グッズ')) {
    return { id: 'goods', label: 'ユニフォーム・グッズ' };
  }
  if (post.thumbTemplate === 'basketball-watching' || tags.includes('観戦環境・配信')) {
    return { id: 'watching', label: '観戦環境・配信' };
  }
  const hay = `${post.slug} ${post.title} ${post.bookTitle} ${tags.join(' ')}`.toLowerCase();
  if (post.slug.startsWith('minibus-')) {
    return { id: 'minibus', label: 'ミニバス育成' };
  }
  if (/バッシュ|シューズ|インソール|ソックス|靴下|リュック|ケイジャー|ルカ|backpack|shoe|バスケットボール|モルテン/.test(hay)) {
    return { id: 'shoes', label: 'バッシュ・ギア' };
  }
  if (/ミニバス|子供|子ども|ジュニア|食事|プロテイン|練習後|身長|遺伝/.test(hay)) {
    return { id: 'minibus', label: 'ミニバス育成' };
  }
  if (/ユニフォーム|ジャージ|グッズ|偽物|ギフト|プレゼント|八村|レブロン|uniform|goods/.test(hay)) {
    return { id: 'goods', label: 'ユニフォーム・グッズ' };
  }
  return { id: 'watching', label: '観戦環境・配信' };
}

export interface HeaderCategoryPostPreview {
  slug: string;
  title: string;
  bookTitle: string;
  eyecatch: string;
  subGenreLabel?: string;
}

export interface HeaderCategoryMenuData {
  categoryId: string;
  totalCount: number;
  subGenres?: { id: SportSubGenre; label: string; en: string; desc: string; count: number }[];
  featuredPosts: HeaderCategoryPostPreview[];
  topTags: string[];
}

export function buildHeaderMenuData(allPosts: BlogPost[]): Record<string, HeaderCategoryMenuData> {
  const out: Record<string, HeaderCategoryMenuData> = {};
  const bballFeaturedSlugs = [
    'nba-how-to-watch-japan-guide',
    'basketball-backpack-cager-asics',
    'outdoor-basketball-jordan-luka-77-pf',
  ];

  for (const catId of Object.keys(CATEGORIES)) {
    const list = allPosts.filter((p) => p.category === catId);
    const tagCounts = new Map<string, number>();
    for (const p of list) {
      for (const t of p.tags || []) {
        if (t && t !== CATEGORIES[catId].shortName && t !== 'バスケ・NBA') {
          tagCounts.set(t, (tagCounts.get(t) || 0) + 1);
        }
      }
    }
    const topTags = Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([t]) => t);

    if (catId === 'basketball') {
      const subCounts: Record<SportSubGenre, number> = { watching: 0, shoes: 0, minibus: 0, goods: 0 };
      for (const p of list) {
        const sg = classifyBasketballSubGenre(p);
        subCounts[sg.id] += 1;
      }
      const bySlug = new Map(list.map((p) => [p.slug, p]));
      const picks: BlogPost[] = [];
      for (const s of bballFeaturedSlugs) {
        const hit = bySlug.get(s);
        if (hit) picks.push(hit);
      }
      for (const p of list) {
        if (picks.length >= 3) break;
        if (!picks.some((x) => x.slug === p.slug)) picks.push(p);
      }
      out[catId] = {
        categoryId: catId,
        totalCount: list.length,
        subGenres: BASKETBALL_SUB_GENRES.map((g) => ({ ...g, count: subCounts[g.id] })),
        featuredPosts: picks.map((p) => ({
          slug: p.slug,
          title: p.title,
          bookTitle: p.bookTitle,
          eyecatch: p.eyecatch,
          subGenreLabel: classifyBasketballSubGenre(p).label,
        })),
        topTags,
      };
    } else {
      out[catId] = {
        categoryId: catId,
        totalCount: list.length,
        featuredPosts: list.slice(0, 3).map((p) => ({
          slug: p.slug,
          title: p.title,
          bookTitle: p.bookTitle,
          eyecatch: p.eyecatch,
        })),
        topTags,
      };
    }
  }
  return out;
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
  '/images/bg/bg-cafe.jpg',
  '/images/bg/bg-thinking.jpg',
  '/images/bg/bg-linen.jpg',
  '/images/bg/bg-habits.jpg',
  '/images/bg/bg-shelf.jpg',
  '/images/bg/bg-evening.jpg',
];

const SLUG_COVER_OVERRIDES: Record<string, string> = {
  'work-books-7-guide': '/images/bg/bg-cafe.jpg',
  'atomic-habits-procrastination': '/images/bg/bg-habits.jpg',
  'zero-second-thinking-memo': '/images/bg/bg-linen.jpg',
  'haisha-no-gaisen-career-recovery': '/images/bg/bg-thinking.jpg',
  'influence-weapons-say-no': '/images/bg/bg-evening.jpg',
  'science-backed-habits-guide': '/images/bg/bg-shelf.jpg',
  'courage-to-be-disliked-boundaries': '/images/bg/bg-cafe.jpg',
  'issue-driven-work-priority': '/images/bg/bg-linen.jpg',
};

/**
 * ホームページの雑誌風モザイクや一覧カードでは文字被りのない自然な写真を使い、
 * カスタムアップロード画像や背景直接指定の記事はそのまま表示する。
 */
export function getCleanCoverPhoto(post: Pick<BlogPost, 'slug' | 'eyecatch' | 'category' | 'isPillar'>): string {
  return normalizeAssetPath(post.eyecatch) || '/images/bg/bg-cafe.jpg';
}
