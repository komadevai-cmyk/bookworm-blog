import { NextResponse } from 'next/server';
import {
  MANAGE_COOKIE_NAME,
  createSessionToken,
  isAdminConfigured,
  isRequestAuthenticated,
  sessionCookieOptions,
  verifyAdminPassword,
} from '@/lib/manage-auth';
import { isGithubCmsConfigured } from '@/lib/github-cms';

export const dynamic = 'force-dynamic';

export async function GET() {
  const configured = isAdminConfigured();
  const authenticated = configured ? await isRequestAuthenticated() : false;
  return NextResponse.json({
    configured,
    authenticated,
    githubReady: isGithubCmsConfigured(),
  });
}

export async function POST(req: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          '管理パスワード（BLOG_ADMIN_PASSWORD）がまだ設定されていません。Vercel の bookworm-blog 環境変数に6文字以上のパスワードを設定してください。',
      },
      { status: 503 }
    );
  }
  try {
    const body = (await req.json()) as { password?: string };
    const ok = verifyAdminPassword(String(body?.password || ''));
    if (!ok) {
      return NextResponse.json({ error: 'パスワードが正しくありません。' }, { status: 401 });
    }
    const token = createSessionToken();
    const res = NextResponse.json({
      authenticated: true,
      githubReady: isGithubCmsConfigured(),
    });
    res.cookies.set(MANAGE_COOKIE_NAME, token, sessionCookieOptions());
    return res;
  } catch {
    return NextResponse.json({ error: 'リクエスト形式が不正です。' }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(MANAGE_COOKIE_NAME, '', {
    ...sessionCookieOptions(),
    maxAge: 0,
  });
  return res;
}
