'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

const BOOKWORM_YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@bookwormlit';

export interface ZatsudanVideoShowcaseItem {
  id: string;
  title: string;
  slug: string;
  articleTitle: string;
  publishedAt: string;
  publishAt?: string;
  durationLabel?: string;
}

interface ZatsudanYouTubeShowcaseProps {
  videos: ZatsudanVideoShowcaseItem[];
}

function isLiveVideo(publishAt?: string, nowMs = Date.now()): boolean {
  if (!publishAt) return true;
  const ts = Date.parse(publishAt);
  if (Number.isNaN(ts)) return true;
  return nowMs >= ts;
}

export function ZatsudanYouTubeShowcase({ videos }: ZatsudanYouTubeShowcaseProps) {
  const [playingIds, setPlayingIds] = useState<Record<string, boolean>>({});
  const [hqFallbacks, setHqFallbacks] = useState<Record<string, boolean>>({});
  const [expanded, setExpanded] = useState(false);
  const [nowMs, setNowMs] = useState<number>(0);

  useEffect(() => {
    setNowMs(Date.now());
  }, []);

  const liveVideos = useMemo(() => {
    return videos.filter((v) => {
      if (!v.publishAt) return true;
      if (!nowMs) return false;
      return isLiveVideo(v.publishAt, nowMs);
    });
  }, [videos, nowMs]);

  if (liveVideos.length === 0) return null;

  const visibleVideos = expanded ? liveVideos : liveVideos.slice(0, 4);
  const hasMore = liveVideos.length > 4;

  return (
    <section
      aria-labelledby="zatsudan-yt-showcase-heading"
      className="relative mb-8 mt-3 rounded-2xl border-2 border-[#D93829]/85 bg-white px-4 pb-5 pt-6 sm:px-5 sm:pb-6 sm:pt-7 shadow-[0_4px_18px_rgba(217,56,41,0.06)]"
    >
      {/* Top Floating YouTube Legend Badge (matches HoopPick light showcase style) */}
      <div className="absolute -top-3.5 left-4 sm:left-5 flex items-center gap-2 rounded-full bg-[#F7F5F0] px-2.5 py-0.5">
        <span
          aria-hidden="true"
          className="inline-flex h-5 w-7 items-center justify-center rounded bg-[#FF0000] text-white"
        >
          <svg viewBox="0 0 24 24" className="h-3 w-3 fill-current" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
        <h2
          id="zatsudan-yt-showcase-heading"
          className="font-sans text-[14px] sm:text-[15px] font-extrabold tracking-[0.02em] text-[#24201C]"
        >
          おすすめYouTube解説動画
        </h2>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className="text-[#6E665C]">
          運営チャンネル <strong className="text-[#24201C]">ブックワーム</strong> の解説動画（クリックでその場で再生）
        </p>
        <a
          href={BOOKWORM_YOUTUBE_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-full bg-[#FEF2F2] border border-[#FECACA] px-3 py-1 text-[11px] font-bold text-[#B91C1C] hover:bg-[#DC2626] hover:text-white hover:border-[#DC2626] transition-colors shrink-0"
        >
          チャンネルを見る ↗
        </a>
      </div>

      {/* 2-Column 16:9 Horizontal Explainer Video Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {visibleVideos.map((video) => {
          const isPlaying = Boolean(playingIds[video.id]);
          const useHq = Boolean(hqFallbacks[video.id]);
          const thumbUrl = useHq
            ? `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`
            : `https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg`;
          const watchUrl = `https://www.youtube.com/watch?v=${video.id}`;

          return (
            <div
              key={video.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-[#E8E3D9] bg-[#111827] hover:border-[#D93829]/70 shadow-[0_3px_12px_rgba(36,32,28,0.08)] transition-all"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[#090D16]">
                {isPlaying ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
                    title={video.title}
                    className="absolute inset-0 h-full w-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setPlayingIds((prev) => ({ ...prev, [video.id]: true }))}
                    aria-label={`${video.title} を再生する`}
                    className="relative block h-full w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D93829]"
                  >
                    <img
                      src={thumbUrl}
                      alt={video.title}
                      width={640}
                      height={360}
                      loading="lazy"
                      onLoad={(e) => {
                        if (!useHq && e.currentTarget.naturalWidth <= 120) {
                          setHqFallbacks((prev) => ({ ...prev, [video.id]: true }));
                        }
                      }}
                      onError={() => {
                        if (!useHq) {
                          setHqFallbacks((prev) => ({ ...prev, [video.id]: true }));
                        }
                      }}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/25"
                    />

                    {video.durationLabel ? (
                      <span className="pointer-events-none absolute left-2 top-2 rounded-md bg-black/75 border border-white/15 px-2 py-0.5 text-[10px] font-bold text-[#FACC15] backdrop-blur-sm">
                        {video.durationLabel}
                      </span>
                    ) : null}

                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex h-11 w-16 items-center justify-center rounded-xl bg-[#FF0000]/95 text-white shadow-[0_6px_20px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:scale-110 group-hover:bg-[#FF0000]"
                    >
                      <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current ml-0.5">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </span>

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 p-2.5">
                      <p className="text-[12px] sm:text-[12.5px] font-bold leading-[1.38] text-white line-clamp-2 drop-shadow">
                        {video.title}
                      </p>
                    </div>
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 bg-[#FAF8F4] px-3 py-2 text-[11px] font-semibold text-[#5A534A]">
                <Link
                  href={`/${video.slug}`}
                  className="truncate text-[#9A6B42] hover:underline"
                >
                  解説記事を読む →
                </Link>
                <a
                  href={watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-[#5A534A] hover:text-[#B91C1C] transition-colors"
                >
                  YouTube ↗
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {hasMore ? (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E6D7BE] bg-[#FAF8F4] px-4 py-1.5 text-xs font-bold text-[#7A5230] hover:bg-[#EFE9DE] transition-colors"
          >
            {expanded
              ? '動画を折りたたむ'
              : `他の解説動画も表示（全${liveVideos.length}本）`}
          </button>
        </div>
      ) : null}
    </section>
  );
}
