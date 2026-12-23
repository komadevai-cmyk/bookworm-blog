# BookWorm 公式ブログ — 「不細工ハーフ後輩のブログ」 (`https://bookworm-blog.com/`)

BookWorm本館（`https://bookwormlit.com`・Supabase DB・認証・厳格CSP）とは **完全に分離された独立Next.js静的ブログプロジェクト** です。

## 特徴
- **100% 静的サイト生成 (SSG / Zero DB)**: 記事は `content/posts/<slug>.json` に保存され、BookWorm本番Supabase DBには一切アクセスしません。
- **独自ドメイン・ルートパス運用**: `https://bookworm-blog.com/` で直接運用し、旧 `/blog/*` 流入は301リダイレクトでルートへ正規化します。
- **SEO & Google Discover 完全対応**:
  - `max-image-preview:large`、`BlogPosting` / `BreadcrumbList` / `FAQPage` JSON-LD、英語スラッグ、自動 `/sitemap.xml`・`/robots.txt`・`/rss.xml`
  - 1200×675px 高視認Discoverアイキャッチ（`fetchpriority="high"` LCP最適化）
  - BookWorm共通 Google AdSense (`ca-pub-3218127736728629`・`/ads.txt`)・環境変数 `NEXT_PUBLIC_GA_MEASUREMENT_ID` によるGA4対応

## デプロイ構成（Vercel Hobby ¥0）
1. GitHub リポジトリ `komadevai-cmyk/bookworm-blog` を Vercel に接続し、Domains に `bookworm-blog.com`（および `www.bookworm-blog.com` → Apex リダイレクト）を設定
2. `BookWorm-App`（`bookwormlit.com`）側では `/blog` および `/blog/:path*` を `https://bookworm-blog.com` へ 301 恒久リダイレクト設定
3. これで `https://bookworm-blog.com/` と全記事・サイトマップ・`ads.txt`・`robots.txt` が本番開通します。

## AutoBoss 0トークン自動公開
```powershell
python C:\AutoBoss\tools\bookworm_blog_publish.py --slug "<english-slug>" --title "..." --description "..." --book-title "..." --category "decision-thinking" --kohai-quote "..." --html-file "..." --audit-json "..." --git-push
```
