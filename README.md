# BookWorm 公式ブログ — 「不細工ハーフ後輩のブログ」 (`https://bookwormlit.com/blog/`)

`bookwormlit.com` のドメインパワーを直接継承しつつ、BookWorm本館（Supabase DB・認証・厳格CSP）とは **完全に分離された独立Next.js静的ブログプロジェクト** です。

## 特徴
- **100% 静的サイト生成 (SSG / Zero DB)**: 記事は `content/posts/<slug>.json` に保存され、BookWorm本番Supabase DBには一切アクセスしません。
- **サブディレクトリ・マルチゾーン対応**: `basePath: '/blog'` 設定済み。BookWorm本館 (`aozora-annotation-app`) の `next.config.mjs` `rewrites()` 経由で `https://bookwormlit.com/blog/` として公開されます。
- **SEO & Google Discover 完全対応**:
  - `max-image-preview:large`、`BlogPosting` / `BreadcrumbList` / `FAQPage` JSON-LD、英語スラッグ、自動 `/blog/sitemap.xml` & `/blog/rss.xml`
  - 1200×675px 高視認Discoverアイキャッチ（`fetchpriority="high"` LCP最適化）
  - BookWorm共通 Google AdSense (`ca-pub-1171893137083541`)・環境変数 `NEXT_PUBLIC_GA_MEASUREMENT_ID` によるGA4対応

## 初回デプロイ手順（Vercel Hobby ¥0）
1. GitHub で新規リポジトリ `komadevai-cmyk/bookworm-blog` を作成し、このフォルダを `git push`
2. Vercel Dashboard で `bookworm-blog` をインポートしてデプロイ（完了後のURL例: `https://bookworm-blog.vercel.app`）
3. BookWorm本館 (`BookWorm-App`) の Vercel Environment Variables に以下を1行追加して再デプロイ：
   - `BOOKWORM_BLOG_ORIGIN` = `https://bookworm-blog.vercel.app`
4. これで `https://bookwormlit.com/blog/` と全記事・サイトマップが本番開通します。

## AutoBoss 0トークン自動公開
```powershell
python C:\AutoBoss\tools\bookworm_blog_publish.py --slug "<english-slug>" --title "..." --description "..." --book-title "..." --category "decision-thinking" --kohai-quote "..." --html-file "..." --audit-json "..." --git-push
```
