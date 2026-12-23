import { NextResponse } from 'next/server';
import { isRequestAuthenticated } from '@/lib/manage-auth';
import { deleteManagePost, listManagePosts, saveManagePost } from '@/lib/github-cms';
import { CATEGORIES, canonicalBlogUrl } from '@/lib/site-config';
import type { BlogPost, FaqItem } from '@/lib/posts';

export const dynamic = 'force-dynamic';

const SLUG_RE = /^[a-z0-9][a-z0-9-]{2,78}[a-z0-9]$/;

function stripDangerousTags(html: string): string {
  return (html || '')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe\b[\s\S]*?<\/iframe>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .trim();
}

function estimateReadingMinutes(html: string): number {
  const plain = html.replace(/<[^>]+>/g, '').replace(/\s+/g, '');
  return Math.max(2, Math.min(20, Math.round(plain.length / 550)));
}

/**
 * If the author writes plain text paragraphs without HTML tags, convert blank-line
 * blocks into clean <p> paragraphs automatically so Boss doesn't have to write HTML!
 */
function normalizeBodyHtml(input: string): string {
  const clean = stripDangerousTags(input);
  if (!clean) return '';
  if (/<(p|h2|h3|div|ul|ol|figure|table|blockquote)\b/i.test(clean)) {
    return clean;
  }
  return clean
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => `<p>${block.replace(/\n/g, '<br />')}</p>`)
    .join('\n\n');
}

export async function GET() {
  if (!(await isRequestAuthenticated())) {
    return NextResponse.json({ error: '認証が必要です。' }, { status: 401 });
  }
  try {
    const result = await listManagePosts();
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : '記事一覧の取得に失敗しました。' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  if (!(await isRequestAuthenticated())) {
    return NextResponse.json({ error: '認証が必要です。' }, { status: 401 });
  }
  try {
    const raw = (await req.json()) as Partial<BlogPost> & { rawBody?: string };
    const slug = String(raw.slug || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (!SLUG_RE.test(slug)) {
      return NextResponse.json(
        { error: 'URLスラッグは4文字以上の半角英小文字・数字・ハイフンで入力してください（例: morning-reading-habit）。' },
        { status: 400 }
      );
    }

    const title = String(raw.title || '').trim();
    if (title.length < 4) {
      return NextResponse.json({ error: '記事タイトルを入力してください。' }, { status: 400 });
    }

    const bodyHtml = normalizeBodyHtml(String(raw.bodyHtml || raw.rawBody || ''));
    if (bodyHtml.length < 20) {
      return NextResponse.json({ error: '記事本文を20文字以上入力してください。' }, { status: 400 });
    }

    const today = new Date().toISOString().slice(0, 10);
    const category = raw.category && CATEGORIES[raw.category] ? raw.category : 'decision-thinking';
    const description =
      String(raw.description || '').trim() ||
      bodyHtml.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').slice(0, 115);

    const faq: FaqItem[] = Array.isArray(raw.faq)
      ? raw.faq
          .map((item) => ({ q: String(item?.q || '').trim(), a: String(item?.a || '').trim() }))
          .filter((item) => item.q && item.a)
      : [];

    const tags = Array.isArray(raw.tags)
      ? raw.tags.map((t) => String(t).trim()).filter(Boolean)
      : [];

    const eyecatch =
      String(raw.eyecatch || '').trim() || '/images/bg/bg-thinking.jpg';

    const post: BlogPost = {
      slug,
      title,
      description,
      bookTitle: String(raw.bookTitle || '編集長コラム').trim(),
      bookAuthor: String(raw.bookAuthor || '').trim(),
      isbn: String(raw.isbn || '').trim() || undefined,
      ownedStatus:
        raw.ownedStatus === 'reviewed' || raw.ownedStatus === 'partially_reviewed_old_edition'
          ? raw.ownedStatus
          : 'not_yet_reviewed',
      category,
      targetAudience: String(raw.targetAudience || '会社員・読書好き全般').trim(),
      tags: tags.length > 0 ? tags : [CATEGORIES[category].shortName],
      publishedAt: /^\d{4}-\d{2}-\d{2}$/.test(String(raw.publishedAt || ''))
        ? String(raw.publishedAt)
        : today,
      updatedAt: today,
      readingMinutes: estimateReadingMinutes(bodyHtml),
      eyecatch,
      eyecatchAlt: String(raw.eyecatchAlt || `${title}のアイキャッチ画像`).trim(),
      featured: Boolean(raw.featured || raw.isPillar),
      isPillar: Boolean(raw.isPillar),
      kohaiLeadQuote:
        String(raw.kohaiLeadQuote || '').trim() ||
        '今日も肩の力を抜いて、明日の仕事がちょっとラクになる話だけ拾っていきましょ。',
      bodyHtml,
      faq: faq.length > 0 ? faq : undefined,
    };

    const saved = await saveManagePost(post);
    return NextResponse.json({
      ok: true,
      post,
      saved,
      liveUrl: canonicalBlogUrl(`/${post.slug}`),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : '記事の保存に失敗しました。' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  if (!(await isRequestAuthenticated())) {
    return NextResponse.json({ error: '認証が必要です。' }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const slug = String(searchParams.get('slug') || '').trim().toLowerCase();
  if (!SLUG_RE.test(slug)) {
    return NextResponse.json({ error: 'スラッグが不正です。' }, { status: 400 });
  }
  try {
    const res = await deleteManagePost(slug);
    return NextResponse.json({ ok: true, slug, result: res });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : '削除に失敗しました。' },
      { status: 500 }
    );
  }
}
