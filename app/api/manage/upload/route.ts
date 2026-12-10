import { NextResponse } from 'next/server';
import { isRequestAuthenticated } from '@/lib/manage-auth';
import { uploadManageImage } from '@/lib/github-cms';

export const dynamic = 'force-dynamic';

const ALLOWED_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
};

export async function POST(req: Request) {
  if (!(await isRequestAuthenticated())) {
    return NextResponse.json({ error: '認証が必要です。' }, { status: 401 });
  }
  try {
    const form = await req.formData();
    const file = form.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: '画像ファイルが選択されていません。' }, { status: 400 });
    }
    const ext = ALLOWED_EXT[file.type];
    if (!ext) {
      return NextResponse.json({ error: 'PNG / JPEG / WebP 画像のみアップロード可能です。' }, { status: 400 });
    }
    if (file.size > 4 * 1024 * 1024) {
      return NextResponse.json({ error: '画像サイズは 4MB 以下にしてください。' }, { status: 400 });
    }
    const buf = Buffer.from(await file.arrayBuffer());
    const stamp = Date.now();
    const base = (file.name || 'image').replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'upload';
    const filename = `${stamp}-${base}.${ext}`;
    const uploaded = await uploadManageImage(filename, buf.toString('base64'));
    return NextResponse.json({ ok: true, ...uploaded });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'アップロードに失敗しました。' },
      { status: 500 }
    );
  }
}
