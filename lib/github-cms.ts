import fs from 'node:fs';
import path from 'node:path';
import type { BlogPost } from './posts';

const REPO_OWNER = (process.env.GITHUB_BLOG_OWNER || 'komadevai-cmyk').trim();
const REPO_NAME = (process.env.GITHUB_BLOG_REPO || 'bookworm-blog').trim();
const REPO_BRANCH = (process.env.GITHUB_BLOG_BRANCH || 'main').trim();

function getGithubToken(): string {
  return (process.env.GITHUB_BLOG_TOKEN || '').trim();
}

export function isGithubCmsConfigured(): boolean {
  return getGithubToken().length > 10;
}

function ghHeaders() {
  return {
    Authorization: `Bearer ${getGithubToken()}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'bookworm-blog-manage-cms',
    'Content-Type': 'application/json',
  };
}

function ghContentsUrl(repoPath: string): string {
  const clean = repoPath.replace(/^\/+/, '');
  return `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${clean}`;
}

async function getRemoteFileSha(repoPath: string): Promise<string | null> {
  const res = await fetch(`${ghContentsUrl(repoPath)}?ref=${encodeURIComponent(REPO_BRANCH)}`, {
    headers: ghHeaders(),
    cache: 'no-store',
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`GitHub lookup failed (${res.status})`);
  }
  const data = (await res.json()) as { sha?: string };
  return data.sha || null;
}

export async function listManagePosts(): Promise<{ posts: BlogPost[]; source: 'github' | 'local' }> {
  if (isGithubCmsConfigured()) {
    const res = await fetch(
      `${ghContentsUrl('content/posts')}?ref=${encodeURIComponent(REPO_BRANCH)}`,
      { headers: ghHeaders(), cache: 'no-store' }
    );
    if (res.ok) {
      const files = (await res.json()) as Array<{ name: string; download_url?: string }>;
      const jsonFiles = files.filter((f) => f.name.endsWith('.json') && f.download_url);
      const posts = await Promise.all(
        jsonFiles.map(async (f) => {
          try {
            const r = await fetch(f.download_url!, {
              headers: { Authorization: `Bearer ${getGithubToken()}` },
              cache: 'no-store',
            });
            if (!r.ok) return null;
            return (await r.json()) as BlogPost;
          } catch {
            return null;
          }
        })
      );
      const valid = posts.filter((p): p is BlogPost => Boolean(p && p.slug && p.title));
      valid.sort((a, b) => Date.parse(b.publishedAt || '2026-01-01') - Date.parse(a.publishedAt || '2026-01-01'));
      return { posts: valid, source: 'github' };
    }
  }

  // Local filesystem fallback (local dev or before GITHUB_BLOG_TOKEN is configured)
  const dir = path.join(process.cwd(), 'content', 'posts');
  if (!fs.existsSync(dir)) return { posts: [], source: 'local' };
  const posts: BlogPost[] = [];
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    try {
      const raw = fs.readFileSync(path.join(dir, file), 'utf-8').replace(/^\uFEFF/, '');
      const parsed = JSON.parse(raw) as BlogPost;
      if (parsed?.slug && parsed?.title) posts.push(parsed);
    } catch {
      // ignore invalid
    }
  }
  posts.sort((a, b) => Date.parse(b.publishedAt || '2026-01-01') - Date.parse(a.publishedAt || '2026-01-01'));
  return { posts, source: 'local' };
}

export async function saveManagePost(post: BlogPost): Promise<{ mode: 'github' | 'local'; commitSha?: string }> {
  const repoPath = `content/posts/${post.slug}.json`;
  const jsonText = JSON.stringify(post, null, 2) + '\n';

  if (isGithubCmsConfigured()) {
    const sha = await getRemoteFileSha(repoPath);
    const body: Record<string, unknown> = {
      message: `${sha ? 'content(manage): update' : 'content(manage): create'} ${post.slug} - ${post.title.slice(0, 40)}`,
      content: Buffer.from(jsonText, 'utf-8').toString('base64'),
      branch: REPO_BRANCH,
    };
    if (sha) body.sha = sha;

    const res = await fetch(ghContentsUrl(repoPath), {
      method: 'PUT',
      headers: ghHeaders(),
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const detail = await res.text();
      throw new Error(`GitHub save failed (${res.status}): ${detail.slice(0, 200)}`);
    }
    const data = (await res.json()) as { commit?: { sha?: string } };
    return { mode: 'github', commitSha: data.commit?.sha };
  }

  if (process.env.VERCEL) {
    throw new Error(
      'Vercel本番で記事を保存するには、bookworm-blog の環境変数に GITHUB_BLOG_TOKEN（GitHub Fine-grained PAT）を設定してください。'
    );
  }

  const outPath = path.join(process.cwd(), 'content', 'posts', `${post.slug}.json`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, jsonText, 'utf-8');
  return { mode: 'local' };
}

export async function deleteManagePost(slug: string): Promise<{ mode: 'github' | 'local' }> {
  const repoPath = `content/posts/${slug}.json`;

  if (isGithubCmsConfigured()) {
    const sha = await getRemoteFileSha(repoPath);
    if (!sha) {
      throw new Error('対象の記事がGitHub上に見つかりませんでした。');
    }
    const res = await fetch(ghContentsUrl(repoPath), {
      method: 'DELETE',
      headers: ghHeaders(),
      body: JSON.stringify({
        message: `content(manage): delete ${slug}`,
        sha,
        branch: REPO_BRANCH,
      }),
    });
    if (!res.ok) {
      const detail = await res.text();
      throw new Error(`GitHub delete failed (${res.status}): ${detail.slice(0, 200)}`);
    }
    return { mode: 'github' };
  }

  if (process.env.VERCEL) {
    throw new Error('Vercel本番で削除するには GITHUB_BLOG_TOKEN の設定が必要です。');
  }

  const filePath = path.join(process.cwd(), 'content', 'posts', `${slug}.json`);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  return { mode: 'local' };
}

export async function uploadManageImage(
  filename: string,
  base64Content: string
): Promise<{ publicUrl: string; mode: 'github' | 'local' }> {
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
  const repoPath = `public/images/uploads/${safeName}`;
  const publicUrl = `/blog/images/uploads/${safeName}`;

  if (isGithubCmsConfigured()) {
    const sha = await getRemoteFileSha(repoPath);
    const body: Record<string, unknown> = {
      message: `assets(manage): upload ${safeName}`,
      content: base64Content,
      branch: REPO_BRANCH,
    };
    if (sha) body.sha = sha;
    const res = await fetch(ghContentsUrl(repoPath), {
      method: 'PUT',
      headers: ghHeaders(),
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const detail = await res.text();
      throw new Error(`GitHub upload failed (${res.status}): ${detail.slice(0, 200)}`);
    }
    return { publicUrl, mode: 'github' };
  }

  if (process.env.VERCEL) {
    throw new Error('画像アップロードには GITHUB_BLOG_TOKEN の設定が必要です。');
  }

  const localPath = path.join(process.cwd(), 'public', 'images', 'uploads', safeName);
  fs.mkdirSync(path.dirname(localPath), { recursive: true });
  fs.writeFileSync(localPath, Buffer.from(base64Content, 'base64'));
  return { publicUrl, mode: 'local' };
}
