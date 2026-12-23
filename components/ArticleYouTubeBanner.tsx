'use client';

import { useEffect, useState } from 'react';
import type { PostYouTubeVideo } from '@/lib/posts';

const BOOKWORM_YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@bookwormlit';

function isReleasedNow(publishAt?: string, nowMs = Date.now()): boolean {
  if (!publishAt) return true;
  const ts = Date.parse(publishAt);
  if (Number.isNaN(ts)) return true;
  return nowMs >= ts;
}

function formatScheduledLabel(publishAt: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(publishAt);
  if (!m) return publishAt;
  return `${Number(m[2])}月${Number(m[3])}日 ${m[4]}:${m[5]}`;
}

interface ArticleYouTubeBannerProps {
  video: PostYouTubeVideo;
  articleTitle?: string;
}

export function ArticleYouTubeBanner({ video, articleTitle }: ArticleYouTubeBannerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [useHqFallback, setUseHqFallback] = useState(false);
  const [released, setReleased] = useState<boolean>(() => !video.publishAt);

  useEffect(() => {
    const check = () => setReleased(isReleasedNow(video.publishAt));
    check();
    if (!video.publishAt) return;
    const targetMs = Date.parse(video.publishAt);
    if (Number.isNaN(targetMs)) return;
    const remaining = targetMs - Date.now();
    if (remaining > 0 && remaining < 86_400_000) {
      const timer = window.setTimeout(check, remaining + 1000);
      return () => window.clearTimeout(timer);
    }
  }, [video.publishAt]);

  const watchUrl = `https://www.youtube.com/watch?v=${video.id}`;
  const thumbUrl = useHqFallback
    ? `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`
    : `https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg`;
  const displayTitle = video.title || articleTitle || 'YouTube解説動画';

  if (!released && video.publishAt) {
    return (
      <section
        aria-label="動画版の公開予定"
        className="mt-7 rounded-2xl border border-[#E6D7BE] bg-[#FAF8F4] px-4 py-3.5 sm:px-5 sm:py-4 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span
            aria-hidden="true"
            className="inline-flex h-7 w-9 shrink-0 items-center justify-center rounded-md bg-[#FF0000] text-white shadow-sm"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-[#24201C]">
              動画版は {formatScheduledLabel(video.publishAt)} にYouTube公開予定
            </p>
            <p className="mt-0.5 text-[11.5px] text-[#6E665C] leading-relaxed">
              運営チャンネル「ブックワーム」で公開され次第、この位置でそのまま再生できます。
            </p>
          </div>
        </div>
        <a
          href={BOOKWORM_YOUTUBE_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-full bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-1.5 text-[11.5px] font-bold text-[#B91C1C] hover:bg-[#DC2626] hover:text-white hover:border-[#DC2626] transition-colors shrink-0"
        >
          チャンネルを見る ↗
        </a>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="article-youtube-heading"
      className="mt-7 overflow-hidden rounded-2xl border-2 border-[#D93829]/80 bg-white shadow-[0_4px_18px_rgba(217,56,41,0.07)]"
    >
      {/* Top Banner Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 bg-[#FAF8F4] border-b border-[#EFEBE3] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            aria-hidden="true"
            className="inline-flex h-6 w-8 shrink-0 items-center justify-center rounded-md bg-[#FF0000] text-white shadow-sm"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <div className="min-w-0">
            <h2
              id="article-youtube-heading"
              className="font-sans text-[13.5px] sm:text-[14.5px] font-extrabold text-[#24201C] leading-snug"
            >
              動画版はこちら
              {video.durationLabel ? (
                <span className="ml-2 inline-block rounded-full bg-[#FEF2F2] border border-[#FECACA] px-2 py-0.5 text-[10.5px] font-bold text-[#B91C1C] align-middle">
                  {video.durationLabel}
                </span>
              ) : null}
            </h2>
            <p className="text-[11px] sm:text-[11.5px] text-[#6E665C] leading-snug">
              YouTube「ブックワーム」の解説動画（クリックでこの場で再生できます）
            </p>
          </div>
        </div>
        <a
          href={watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-full bg-[#FEF2F2] border border-[#FECACA] px-3 py-1 text-[11px] font-bold text-[#B91C1C] hover:bg-[#DC2626] hover:text-white hover:border-[#DC2626] transition-colors shrink-0"
        >
          YouTubeで観る ↗
        </a>
      </div>

      {/* 16:9 Lite YouTube Facade */}
      <div className="relative aspect-video w-full bg-[#0B1120]">
        {isPlaying ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
            title={displayTitle}
            className="absolute inset-0 h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button
            type="button"
            onClick={() => setIsPlaying(true)}
            aria-label={`動画版「${displayTitle}」を再生する`}
            className="group relative block h-full w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D93829]"
          >
            <img
              src={thumbUrl}
              alt={`${displayTitle}（YouTube動画サムネイル）`}
              width={1280}
              height={720}
              loading="lazy"
              onLoad={(e) => {
                if (!useHqFallback && e.currentTarget.naturalWidth <= 120) {
                  setUseHqFallback(true);
                }
              }}
              onError={() => {
                if (!useHqFallback) setUseHqFallback(true);
              }}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/20"
            />

            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex h-14 w-20 sm:h-16 sm:w-24 items-center justify-center rounded-2xl bg-[#FF0000]/95 text-white shadow-[0_8px_28px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:scale-110 group-hover:bg-[#FF0000]"
            >
              <svg viewBox="0 0 24 24" className="h-8 w-8 sm:h-9 sm:w-9 fill-current ml-0.5">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 sm:p-4">
              <p className="text-xs sm:text-sm font-bold leading-snug text-white line-clamp-2 drop-shadow">
                {displayTitle}
              </p>
            </div>
          </button>
        )}
      </div>
    </section>
  );
}
