'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { CATEGORIES } from '@/lib/site-config';
import type { BlogPost, FaqItem } from '@/lib/posts';
import { KohaiAvatar } from './KohaiAvatar';

const PRESET_COVERS = [
  { label: 'カフェ＆ラテ', url: '/blog/images/bg/bg-cafe.jpg' },
  { label: '朝の書斎デスク', url: '/blog/images/bg/bg-thinking.jpg' },
  { label: 'リネン＆ノート', url: '/blog/images/bg/bg-linen.jpg' },
  { label: '明るい窓辺', url: '/blog/images/bg/bg-habits.jpg' },
  { label: '木の本棚', url: '/blog/images/bg/bg-shelf.jpg' },
  { label: '夜の読書ランプ', url: '/blog/images/bg/bg-evening.jpg' },
];

interface EditorFormState {
  slug: string;
  title: string;
  description: string;
  bookTitle: string;
  bookAuthor: string;
  category: string;
  targetAudience: string;
  tagsText: string;
  publishedAt: string;
  eyecatch: string;
  kohaiLeadQuote: string;
  bodyHtml: string;
  isPillar: boolean;
  faq: FaqItem[];
}

function emptyForm(): EditorFormState {
  return {
    slug: '',
    title: '',
    description: '',
    bookTitle: '',
    bookAuthor: '',
    category: 'decision-thinking',
    targetAudience: '会社員・ビジネスパーソン',
    tagsText: '読書, 仕事術',
    publishedAt: new Date().toISOString().slice(0, 10),
    eyecatch: '/blog/images/bg/bg-cafe.jpg',
    kohaiLeadQuote: '気合じゃなくて仕組みでラクしていきましょ。まずは1つだけ試せばOKです。',
    bodyHtml: '',
    isPillar: false,
    faq: [],
  };
}

function postToForm(p: BlogPost): EditorFormState {
  return {
    slug: p.slug,
    title: p.title,
    description: p.description || '',
    bookTitle: p.bookTitle || '',
    bookAuthor: p.bookAuthor || '',
    category: p.category || 'decision-thinking',
    targetAudience: p.targetAudience || '会社員・ビジネスパーソン',
    tagsText: (p.tags || []).join(', '),
    publishedAt: p.publishedAt || new Date().toISOString().slice(0, 10),
    eyecatch: p.eyecatch || '/blog/images/bg/bg-cafe.jpg',
    kohaiLeadQuote: p.kohaiLeadQuote || '',
    bodyHtml: p.bodyHtml || '',
    isPillar: Boolean(p.isPillar),
    faq: p.faq ? [...p.faq] : [],
  };
}

function previewNormalizeHtml(input: string): string {
  const s = (input || '').trim();
  if (!s) return '<p style="color:#8A8176;">ここに記事プレビューが表示されます…</p>';
  if (/<(p|h2|h3|div|ul|ol|figure|table|blockquote)\b/i.test(s)) return s;
  return s
    .split(/\n{2,}/)
    .map((b) => `<p>${b.trim().replace(/\n/g, '<br />')}</p>`)
    .join('\n');
}

export function ManageDashboardClient() {
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [githubReady, setGithubReady] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [sourceMode, setSourceMode] = useState<'github' | 'local'>('local');
  const [search, setSearch] = useState('');

  const [view, setView] = useState<'list' | 'edit'>('list');
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [form, setForm] = useState<EditorFormState>(emptyForm());
  const [editorTab, setEditorTab] = useState<'write' | 'preview'>('write');

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string; url?: string } | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  async function refreshPosts() {
    const res = await fetch('/blog/api/manage/posts', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as { posts: BlogPost[]; source: 'github' | 'local' };
      setPosts(data.posts || []);
      setSourceMode(data.source || 'local');
    }
  }

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/blog/api/manage/auth', { cache: 'no-store' });
        const data = (await res.json()) as {
          configured: boolean;
          authenticated: boolean;
          githubReady: boolean;
        };
        setConfigured(data.configured);
        setAuthenticated(data.authenticated);
        setGithubReady(data.githubReady);
        if (data.authenticated) {
          await refreshPosts();
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    const res = await fetch('/blog/api/manage/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = (await res.json()) as { authenticated?: boolean; githubReady?: boolean; error?: string };
    if (!res.ok || !data.authenticated) {
      setAuthError(data.error || 'ログインできませんでした。');
      return;
    }
    setAuthenticated(true);
    setGithubReady(Boolean(data.githubReady));
    setPassword('');
    await refreshPosts();
  }

  async function handleLogout() {
    await fetch('/blog/api/manage/auth', { method: 'DELETE' });
    setAuthenticated(false);
    setPosts([]);
  }

  function openNewEditor() {
    setForm(emptyForm());
    setIsEditingExisting(false);
    setEditorTab('write');
    setNotice(null);
    setView('edit');
  }

  function openEditPost(p: BlogPost) {
    setForm(postToForm(p));
    setIsEditingExisting(true);
    setEditorTab('write');
    setNotice(null);
    setView('edit');
  }

  function insertSnippet(snippet: string) {
    const ta = textareaRef.current;
    if (!ta) {
      setForm((prev) => ({ ...prev, bodyHtml: prev.bodyHtml + '\n' + snippet }));
      return;
    }
    const start = ta.selectionStart ?? form.bodyHtml.length;
    const end = ta.selectionEnd ?? form.bodyHtml.length;
    const before = form.bodyHtml.slice(0, start);
    const after = form.bodyHtml.slice(end);
    const nextVal = `${before}${snippet}${after}`;
    setForm((prev) => ({ ...prev, bodyHtml: nextVal }));
    setTimeout(() => {
      ta.focus();
      const pos = start + snippet.length;
      ta.setSelectionRange(pos, pos);
    }, 0);
  }

  async function handleImageUpload(file: File, target: 'eyecatch' | 'body') {
    setUploading(true);
    setNotice(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/blog/api/manage/upload', { method: 'POST', body: fd });
      const data = (await res.json()) as { ok?: boolean; publicUrl?: string; error?: string };
      if (!res.ok || !data.publicUrl) {
        setNotice({ type: 'err', text: data.error || '画像アップロードに失敗しました。' });
        return;
      }
      if (target === 'eyecatch') {
        setForm((prev) => ({ ...prev, eyecatch: data.publicUrl! }));
        setNotice({ type: 'ok', text: `アイキャッチ画像をアップロードしました（${data.publicUrl}）` });
      } else {
        insertSnippet(
          `\n<figure style="margin:24px 0;"><img src="${data.publicUrl}" alt="記事画像" style="width:100%;border-radius:8px;" /></figure>\n`
        );
        setNotice({ type: 'ok', text: '本文に画像を挿入しました！' });
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const tags = form.tagsText
        .split(/[,、]/)
        .map((t) => t.trim())
        .filter(Boolean);
      const res = await fetch('/blog/api/manage/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: form.slug,
          title: form.title,
          description: form.description,
          bookTitle: form.bookTitle,
          bookAuthor: form.bookAuthor,
          category: form.category,
          targetAudience: form.targetAudience,
          tags,
          publishedAt: form.publishedAt,
          eyecatch: form.eyecatch,
          kohaiLeadQuote: form.kohaiLeadQuote,
          bodyHtml: form.bodyHtml,
          isPillar: form.isPillar,
          faq: form.faq,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; liveUrl?: string; saved?: { mode: string }; error?: string };
      if (!res.ok || !data.ok) {
        setNotice({ type: 'err', text: data.error || '保存に失敗しました。' });
        return;
      }
      setIsEditingExisting(true);
      await refreshPosts();
      setNotice({
        type: 'ok',
        text:
          data.saved?.mode === 'github'
            ? '保存＆GitHubへ公開しました！約25秒後に本番ブログへ自動反映されます。'
            : 'ローカル保存が完了しました！',
        url: data.liveUrl,
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(slug: string, title: string) {
    if (!window.confirm(`本当にこの記事を削除しますか？\n\n「${title}」\n(/blog/${slug})`)) {
      return;
    }
    setNotice(null);
    const res = await fetch(`/blog/api/manage/posts?slug=${encodeURIComponent(slug)}`, {
      method: 'DELETE',
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      setNotice({ type: 'err', text: data.error || '削除に失敗しました。' });
      return;
    }
    await refreshPosts();
    setNotice({ type: 'ok', text: `「${title}」を削除しました（約25秒後に本番へ反映されます）。` });
  }

  function suggestSlug() {
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const catShort = form.category.split('-')[0] || 'post';
    setForm((prev) => ({
      ...prev,
      slug: prev.slug || `${catShort}-note-${stamp}`,
    }));
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-[#8A8176]">
        読み込み中…
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="rounded-2xl border border-[#E8E3D9] bg-white p-7 shadow-[0_6px_28px_rgba(36,32,28,0.06)]">
          <div className="flex flex-col items-center text-center mb-6">
            <KohaiAvatar size={72} className="mb-3" />
            <p className="text-[10px] tracking-[0.2em] uppercase text-[#9A6B42] font-semibold">
              BLOG STUDIO
            </p>
            <h1 className="font-serif text-xl font-bold text-[#24201C] mt-1">
              ブログ専用 管理・執筆スタジオ
            </h1>
            <p className="mt-1.5 text-xs text-[#7A7267]">
              BookWorm本館の管理画面とは完全に独立した、ブログ専用の管理ページです。
            </p>
          </div>

          {!configured ? (
            <div className="rounded-xl bg-[#FAF8F4] border border-[#E6DFD3] p-4 text-xs leading-relaxed text-[#4A443D] space-y-2">
              <p className="font-bold text-[#9A3412]">初期設定が1つだけ必要です</p>
              <p>
                Vercel の <strong>bookworm-blog</strong> プロジェクト → Settings → Environment Variables に以下の2つを追加して Redeploy すると、ここからいつでも記事の作成・編集・削除ができるようになります。
              </p>
              <ul className="list-disc list-inside space-y-1 text-[11px] font-mono bg-white p-3 rounded border border-[#E8E3D9]">
                <li>BLOG_ADMIN_PASSWORD = ボスのお好きなパスワード</li>
                <li>GITHUB_BLOG_TOKEN = GitHub Fine-grained PAT</li>
              </ul>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="manage-pwd" className="block text-xs font-bold text-[#4A443D] mb-1.5">
                  ブログ管理パスワード
                </label>
                <input
                  id="manage-pwd"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="パスワードを入力"
                  className="w-full rounded-lg border border-[#D8D0C2] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#24201C] focus:border-[#9A6B42] focus:bg-white focus:outline-none"
                />
              </div>
              {authError ? (
                <p className="text-xs font-bold text-[#B91C1C]">{authError}</p>
              ) : null}
              <button
                type="submit"
                className="w-full rounded-lg bg-[#24201C] py-2.5 text-sm font-bold text-[#FAF8F4] hover:bg-[#9A6B42] transition-colors"
              >
                ログインして管理画面を開く
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const filteredPosts = posts.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q) ||
      (p.bookTitle || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-[1140px] px-4 sm:px-6 py-8">
      {/* Studio Header Bar */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#E8E3D9] bg-white px-5 py-4 shadow-[0_2px_12px_rgba(36,32,28,0.03)]">
        <div className="flex items-center gap-3.5">
          <KohaiAvatar size={48} />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-serif text-lg sm:text-xl font-bold text-[#24201C]">
                ブログ専用 管理・執筆スタジオ
              </h1>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  githubReady
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {githubReady ? 'GitHub自動公開：ON' : `接続モード：${sourceMode}（要GITHUB_BLOG_TOKEN）`}
              </span>
            </div>
            <p className="text-xs text-[#8A8176]">
              公開中 {posts.length}記事 ／ AutoBoss自動執筆記事もボス自作記事もここで一括管理できます
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {view === 'edit' ? (
            <button
              type="button"
              onClick={() => setView('list')}
              className="rounded-lg border border-[#D8D0C2] bg-[#FAF8F4] px-3.5 py-2 text-xs font-bold text-[#24201C] hover:border-[#9A6B42]"
            >
              ← 記事一覧へ戻る
            </button>
          ) : (
            <button
              type="button"
              onClick={openNewEditor}
              className="rounded-lg bg-[#9A6B42] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#7A5230] transition-colors"
            >
              ＋ 新しい記事を書く
            </button>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-[#E5DFD3] px-3 py-2 text-xs text-[#6E665C] hover:text-[#24201C]"
          >
            ログアウト
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {notice ? (
        <div
          className={`mb-6 rounded-xl border px-4 py-3 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2 ${
            notice.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-red-200 bg-red-50 text-red-900'
          }`}
        >
          <span>{notice.text}</span>
          {notice.url ? (
            <a
              href={notice.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold underline"
            >
              公開ページを確認 ↗
            </a>
          ) : null}
        </div>
      ) : null}

      {view === 'list' ? (
        /* ================= POST LIST VIEW ================= */
        <section className="rounded-2xl border border-[#E8E3D9] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(36,32,28,0.03)]">
          <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-serif text-base font-bold text-[#24201C]">
              公開記事一覧（{filteredPosts.length}件）
            </h2>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="タイトル・スラッグ・書籍名で絞り込み…"
              className="w-full sm:w-72 rounded-full border border-[#DFD8CC] bg-[#FAF8F4] px-4 py-2 text-xs focus:border-[#9A6B42] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="divide-y divide-[#F0ECE4]">
            {filteredPosts.map((p) => {
              const cat = CATEGORIES[p.category];
              return (
                <div
                  key={p.slug}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#8A8176]">
                      <span className="font-bold text-[#9A6B42]">
                        {cat ? cat.shortName : p.category}
                      </span>
                      <span>・</span>
                      <span>{p.publishedAt}</span>
                      <span>・</span>
                      <span className="font-mono text-[10.5px]">/blog/{p.slug}</span>
                    </div>
                    <p className="mt-1 font-serif text-sm sm:text-[15px] font-bold text-[#24201C] leading-snug">
                      {p.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#7A7267] truncate">
                      書籍：{p.bookTitle}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href={`/${p.slug}`}
                      target="_blank"
                      className="rounded-lg border border-[#E5DFD3] bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium text-[#4A443D] hover:border-[#9A6B42]"
                    >
                      見る ↗
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEditPost(p)}
                      className="rounded-lg bg-[#24201C] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#9A6B42] transition-colors"
                    >
                      編集
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.slug, p.title)}
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      削除
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        /* ================= ARTICLE EDITOR FORM ================= */
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Main Editor Column (8 cols) */}
            <div className="lg:col-span-8 space-y-5 rounded-2xl border border-[#E8E3D9] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(36,32,28,0.03)]">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="ed-title" className="text-xs font-bold text-[#24201C]">
                    記事タイトル（必須）
                  </label>
                  <span
                    className={`text-[11px] font-bold ${
                      form.title.length >= 26 && form.title.length <= 42
                        ? 'text-emerald-700'
                        : 'text-[#8A8176]'
                    }`}
                  >
                    現在 {form.title.length} 文字（検索おすすめ：32〜38文字）
                  </span>
                </div>
                <input
                  id="ed-title"
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="例：『エッセンシャル思考』やることを減らして成果を上げる朝5分の決め方"
                  className="w-full rounded-lg border border-[#D8D0C2] bg-[#FAF8F4] px-3.5 py-2.5 text-sm font-bold text-[#24201C] focus:border-[#9A6B42] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="ed-desc" className="block text-xs font-bold text-[#24201C] mb-1.5">
                  検索結果・一覧に出る短い紹介文（80〜120文字目安・空欄なら本文から自動生成）
                </label>
                <textarea
                  id="ed-desc"
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="読者がクリックしたくなる1〜2文の要約を入力"
                  className="w-full rounded-lg border border-[#D8D0C2] bg-[#FAF8F4] px-3.5 py-2 text-xs sm:text-sm text-[#24201C] focus:border-[#9A6B42] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Cat Quote Box */}
              <div className="rounded-xl bg-[#FAF8F4] border border-[#E6DFD3] p-4">
                <div className="flex items-start gap-3">
                  <KohaiAvatar size={46} />
                  <div className="flex-1 min-w-0">
                    <label htmlFor="ed-quote" className="block text-xs font-bold text-[#9A6B42] mb-1">
                      ネコちゃん（後輩）の冒頭ひとこと
                    </label>
                    <textarea
                      id="ed-quote"
                      rows={2}
                      value={form.kohaiLeadQuote}
                      onChange={(e) => setForm({ ...form, kohaiLeadQuote: e.target.value })}
                      placeholder="記事の冒頭で読者の緊張をほぐす本音の一言"
                      className="w-full rounded-lg border border-[#DFD8CC] bg-white px-3 py-2 text-xs sm:text-sm text-[#24201C] focus:border-[#9A6B42] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Body Editor with Quick Insert Toolbar + Live Preview Toggle */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <label htmlFor="ed-body" className="text-xs font-bold text-[#24201C]">
                    記事本文（普通の文章の改行だけでも自動で綺麗に整形されます／HTML直書きもOK）
                  </label>
                  <div className="inline-flex rounded-lg border border-[#E5DFD3] bg-[#FAF8F4] p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setEditorTab('write')}
                      className={`px-3 py-1 rounded-md font-bold ${
                        editorTab === 'write' ? 'bg-white text-[#24201C] shadow-sm' : 'text-[#7A7267]'
                      }`}
                    >
                      編集
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorTab('preview')}
                      className={`px-3 py-1 rounded-md font-bold ${
                        editorTab === 'preview' ? 'bg-white text-[#24201C] shadow-sm' : 'text-[#7A7267]'
                      }`}
                    >
                      見た目プレビュー
                    </button>
                  </div>
                </div>

                {editorTab === 'write' ? (
                  <>
                    {/* Easy One-Click Blog Formatting Toolbar */}
                    <div className="mb-2 flex flex-wrap items-center gap-1.5 rounded-t-lg border border-b-0 border-[#D8D0C2] bg-[#FAF8F4] p-2 text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => insertSnippet('\n<h2>ここに大見出し</h2>\n<p>本文を書く…</p>\n')}
                        className="rounded border border-[#D8D0C2] bg-white px-2.5 py-1 hover:border-[#9A6B42]"
                      >
                        ＋ 見出し(H2)
                      </button>
                      <button
                        type="button"
                        onClick={() => insertSnippet('\n<h3>ここに小見出し</h3>\n<p>本文を書く…</p>\n')}
                        className="rounded border border-[#D8D0C2] bg-white px-2.5 py-1 hover:border-[#9A6B42]"
                      >
                        ＋ 小見出し(H3)
                      </button>
                      <button
                        type="button"
                        onClick={() => insertSnippet('<strong>太字にしたい言葉</strong>')}
                        className="rounded border border-[#D8D0C2] bg-white px-2.5 py-1 hover:border-[#9A6B42]"
                      >
                        太字
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          insertSnippet(
                            '<span style="background:linear-gradient(transparent 60%, #FEF08A 60%);font-weight:700;">重要フレーズ</span>'
                          )
                        }
                        className="rounded border border-[#D8D0C2] bg-white px-2.5 py-1 hover:border-[#9A6B42]"
                      >
                        蛍光マーカー
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          insertSnippet('\n<ul>\n  <li>ポイント1</li>\n  <li>ポイント2</li>\n  <li>ポイント3</li>\n</ul>\n')
                        }
                        className="rounded border border-[#D8D0C2] bg-white px-2.5 py-1 hover:border-[#9A6B42]"
                      >
                        箇条書き
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          insertSnippet(
                            '\n<div style="display:flex;align-items:flex-start;gap:14px;margin:22px 0;"><img src="/blog/images/kohai-cat.png" alt="後輩" width="52" height="52" style="width:52px;height:52px;border-radius:50%;object-fit:cover;border:2px solid #E5DFD3;" /><div class="kohai-bubble" style="flex:1;padding:12px 16px;"><p style="margin:0;">ここにネコちゃん後輩の本音ツッコミを入れる</p></div></div>\n'
                          )
                        }
                        className="rounded border border-[#D8D0C2] bg-white px-2.5 py-1 hover:border-[#9A6B42]"
                      >
                        🐱 ネコ吹き出し
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          insertSnippet(
                            '\n<div style="background:#FAF8F4;border-left:4px solid #9A6B42;padding:14px 18px;border-radius:6px;margin:20px 0;"><p style="margin:0;font-weight:700;">ここだけ覚えておけばOK</p><p style="margin:6px 0 0;">要点を1〜2行でまとめる</p></div>\n'
                          )
                        }
                        className="rounded border border-[#D8D0C2] bg-white px-2.5 py-1 hover:border-[#9A6B42]"
                      >
                        ポイント枠
                      </button>
                      <label className="cursor-pointer rounded border border-[#D8D0C2] bg-white px-2.5 py-1 hover:border-[#9A6B42]">
                        {uploading ? 'UP中…' : '📷 本文に画像追加'}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          disabled={uploading}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) void handleImageUpload(f, 'body');
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </div>
                    <textarea
                      id="ed-body"
                      ref={textareaRef}
                      rows={18}
                      required
                      value={form.bodyHtml}
                      onChange={(e) => setForm({ ...form, bodyHtml: e.target.value })}
                      placeholder="ここに記事の本文を書いてください。上のボタンで「見出し」「ネコ吹き出し」「ポイント枠」もワンクリックで差し込めます！"
                      className="w-full rounded-b-lg border border-[#D8D0C2] bg-white px-4 py-3 text-sm leading-relaxed text-[#24201C] font-mono focus:border-[#9A6B42] focus:outline-none"
                    />
                  </>
                ) : (
                  <div
                    className="blog-prose min-h-[360px] rounded-lg border border-[#E5DFD3] bg-white p-5 sm:p-6"
                    dangerouslySetInnerHTML={{ __html: previewNormalizeHtml(form.bodyHtml) }}
                  />
                )}
              </div>

              {/* FAQ Builder */}
              <div className="pt-4 border-t border-[#EFEBE3]">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-bold text-[#24201C]">
                    よくある質問（FAQ・任意／Google検索のリッチ表示対応）
                  </h3>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, faq: [...form.faq, { q: '', a: '' }] })}
                    className="rounded-lg border border-[#D8D0C2] bg-[#FAF8F4] px-3 py-1 text-xs font-bold hover:border-[#9A6B42]"
                  >
                    ＋ FAQを追加
                  </button>
                </div>
                <div className="space-y-3">
                  {form.faq.map((item, idx) => (
                    <div key={idx} className="rounded-xl border border-[#E8E3D9] bg-[#FAF8F4] p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#9A6B42]">FAQ #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setForm({ ...form, faq: form.faq.filter((_, i) => i !== idx) })
                          }
                          className="text-[11px] text-red-700 hover:underline"
                        >
                          削除
                        </button>
                      </div>
                      <input
                        type="text"
                        value={item.q}
                        onChange={(e) => {
                          const next = [...form.faq];
                          next[idx] = { ...next[idx], q: e.target.value };
                          setForm({ ...form, faq: next });
                        }}
                        placeholder="質問（例：本を買わなくても実践できますか？）"
                        className="w-full rounded border border-[#DFD8CC] bg-white px-3 py-1.5 text-xs"
                      />
                      <textarea
                        rows={2}
                        value={item.a}
                        onChange={(e) => {
                          const next = [...form.faq];
                          next[idx] = { ...next[idx], a: e.target.value };
                          setForm({ ...form, faq: next });
                        }}
                        placeholder="回答"
                        className="w-full rounded border border-[#DFD8CC] bg-white px-3 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Publishing Settings Column (4 cols) */}
            <div className="lg:col-span-4 space-y-5 rounded-2xl border border-[#E8E3D9] bg-white p-5 shadow-[0_2px_12px_rgba(36,32,28,0.03)]">
              <h2 className="widget-heading">公開設定</h2>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="ed-slug" className="text-xs font-bold text-[#24201C]">
                    URLスラッグ（半角英数字）
                  </label>
                  {!isEditingExisting ? (
                    <button
                      type="button"
                      onClick={suggestSlug}
                      className="text-[11px] font-bold text-[#9A6B42] hover:underline"
                    >
                      自動入力
                    </button>
                  ) : null}
                </div>
                <input
                  id="ed-slug"
                  type="text"
                  required
                  disabled={isEditingExisting}
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="例：my-favorite-book-2026"
                  className="w-full rounded-lg border border-[#D8D0C2] bg-[#FAF8F4] px-3 py-2 text-xs font-mono disabled:opacity-60 focus:border-[#9A6B42] focus:bg-white focus:outline-none"
                />
                <p className="mt-1 text-[10.5px] text-[#8A8176] break-all">
                  公開URL：https://bookwormlit.com/blog/{form.slug || 'xxx'}
                </p>
              </div>

              <div>
                <label htmlFor="ed-cat" className="block text-xs font-bold text-[#24201C] mb-1">
                  カテゴリ
                </label>
                <select
                  id="ed-cat"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-lg border border-[#D8D0C2] bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#9A6B42] focus:bg-white focus:outline-none"
                >
                  {Object.values(CATEGORIES).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ed-date" className="block text-xs font-bold text-[#24201C] mb-1">
                    公開日
                  </label>
                  <input
                    id="ed-date"
                    type="date"
                    value={form.publishedAt}
                    onChange={(e) => setForm({ ...form, publishedAt: e.target.value })}
                    className="w-full rounded-lg border border-[#D8D0C2] bg-[#FAF8F4] px-2.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="ed-target" className="block text-xs font-bold text-[#24201C] mb-1">
                    対象読者
                  </label>
                  <input
                    id="ed-target"
                    type="text"
                    value={form.targetAudience}
                    onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
                    className="w-full rounded-lg border border-[#D8D0C2] bg-[#FAF8F4] px-2.5 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="ed-book" className="block text-xs font-bold text-[#24201C] mb-1">
                  取り上げる書籍名（雑記・コラムなら「ボスの雑記」等でOK）
                </label>
                <input
                  id="ed-book"
                  type="text"
                  value={form.bookTitle}
                  onChange={(e) => setForm({ ...form, bookTitle: e.target.value })}
                  placeholder="例：エッセンシャル思考"
                  className="w-full rounded-lg border border-[#D8D0C2] bg-[#FAF8F4] px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label htmlFor="ed-author" className="block text-xs font-bold text-[#24201C] mb-1">
                  著者名（任意）
                </label>
                <input
                  id="ed-author"
                  type="text"
                  value={form.bookAuthor}
                  onChange={(e) => setForm({ ...form, bookAuthor: e.target.value })}
                  placeholder="例：グレッグ・マキューン"
                  className="w-full rounded-lg border border-[#D8D0C2] bg-[#FAF8F4] px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label htmlFor="ed-tags" className="block text-xs font-bold text-[#24201C] mb-1">
                  タグ（カンマ区切り）
                </label>
                <input
                  id="ed-tags"
                  type="text"
                  value={form.tagsText}
                  onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                  placeholder="仕事術, 読書, 時間管理"
                  className="w-full rounded-lg border border-[#D8D0C2] bg-[#FAF8F4] px-3 py-2 text-xs"
                />
              </div>

              {/* Cover Image Picker + Upload */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-[#24201C]">アイキャッチ画像</span>
                  <label className="cursor-pointer text-[11px] font-bold text-[#9A6B42] hover:underline">
                    {uploading ? 'アップロード中…' : '📷 写真をUP'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      disabled={uploading}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleImageUpload(f, 'eyecatch');
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>

                {form.eyecatch ? (
                  <div className="mb-2 aspect-[16/9] overflow-hidden rounded-lg border border-[#E5DFD3] bg-[#ECE7DD]">
                    <img
                      src={form.eyecatch}
                      alt="選択中のアイキャッチ"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : null}

                <div className="grid grid-cols-3 gap-1.5 mb-2">
                  {PRESET_COVERS.map((c) => (
                    <button
                      key={c.url}
                      type="button"
                      onClick={() => setForm({ ...form, eyecatch: c.url })}
                      className={`overflow-hidden rounded border text-[10px] text-center ${
                        form.eyecatch === c.url
                          ? 'border-[#9A6B42] ring-2 ring-[#9A6B42]/40 font-bold'
                          : 'border-[#E5DFD3]'
                      }`}
                    >
                      <img src={c.url} alt={c.label} className="aspect-[16/10] w-full object-cover" />
                      <span className="block py-0.5 truncate px-1">{c.label}</span>
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  value={form.eyecatch}
                  onChange={(e) => setForm({ ...form, eyecatch: e.target.value })}
                  placeholder="画像パスまたはURL"
                  className="w-full rounded-lg border border-[#D8D0C2] bg-[#FAF8F4] px-2.5 py-1.5 text-[11px] font-mono"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-[#4A443D] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPillar}
                  onChange={(e) => setForm({ ...form, isPillar: e.target.checked })}
                  className="rounded border-[#D8D0C2]"
                />
                <span>トップの「注目の特集記事（まとめ）」として扱う</span>
              </label>

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-[#9A6B42] py-3 text-sm font-bold text-white shadow hover:bg-[#7A5230] disabled:opacity-60 transition-colors"
              >
                {saving
                  ? '保存・公開処理中…'
                  : isEditingExisting
                  ? '変更を保存して公開する'
                  : 'この内容で記事を公開する'}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
