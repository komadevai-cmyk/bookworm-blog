'use client';

import { useState } from 'react';

export interface YouTubeShortItem {
  id: string;
  title: string;
  tag: string;
  meta: string;
}

export const FEATURED_YOUTUBE_SHORTS: YouTubeShortItem[] = [
  {
    id: '3IctbFrFdWo',
    title: 'もしもシャキール・オニールの中にカリーが宿ったら？',
    tag: '3D検証',
    meta: '人気No.1ショート',
  },
  {
    id: '2YrcKEEscVY',
    title: 'NBAスター達の謎習慣10選 パート1',
    tag: '10選スライド',
    meta: 'NBAトリビア',
  },
  {
    id: 'PnLYLXChW4w',
    title: 'NBAスター達の意外過ぎる学生時代10選 PT.3',
    tag: '10選スライド',
    meta: 'NBAトリビア',
  },
  {
    id: 'X7PSlN04YVI',
    title: 'もしもウェンバンヤマが1965年にタイムスリップしたら？',
    tag: '3D検証',
    meta: 'NBAもしも検証',
  },
];

interface YouTubeShowcaseSectionProps {
  variant?: 'light' | 'dark';
}

export function YouTubeShowcaseSection({ variant = 'light' }: YouTubeShowcaseSectionProps) {
  const [playingIds, setPlayingIds] = useState<Record<string, boolean>>({});
  const isDark = variant === 'dark';

  const startPlaying = (id: string) => {
    setPlayingIds((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section
      aria-labelledby={isDark ? 'yt-showcase-dark-heading' : 'yt-showcase-light-heading'}
      className={
        isDark
          ? 'relative mb-10 sm:mb-12 rounded-2xl border border-[#F97316]/35 bg-[#111827] px-4 pb-5 pt-5 sm:px-6 sm:pb-6 sm:pt-6 shadow-[0_10px_32px_rgba(0,0,0,0.35)]'
          : 'relative mb-9 mt-2 rounded-2xl border-2 border-[#D93829]/85 bg-white px-4 pb-5 pt-6 sm:px-5 sm:pb-6 sm:pt-7 shadow-[0_4px_18px_rgba(217,56,41,0.06)]'
      }
    >
      {/* Top Floating Legend Badge (Light Blog Top) or Sporty Bar (Dark Arena Hub) */}
      {isDark ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-6 w-8 items-center justify-center rounded-md bg-[#FF0000] text-white shadow-sm"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
            <div>
              <p className="font-sport text-[10px] tracking-[0.18em] uppercase text-[#FB923C] font-bold leading-none">
                HOOPPICK SHORTS // YOUTUBE
              </p>
              <h2
                id="yt-showcase-dark-heading"
                className="mt-0.5 text-sm sm:text-base font-extrabold text-white"
              >
                おすすめYouTubeショート動画
              </h2>
            </div>
          </div>
          <a
            href="https://www.youtube.com/@HoopPick-com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11px] font-bold text-slate-200 hover:border-[#F97316] hover:text-[#FB923C] transition-colors"
          >
            @HoopPick-com を見る ↗
          </a>
        </div>
      ) : (
        <>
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
              id="yt-showcase-light-heading"
              className="font-sans text-[14px] sm:text-[15px] font-extrabold tracking-[0.02em] text-[#24201C]"
            >
              おすすめYouTube動画
            </h2>
          </div>

          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <p className="text-[#6E665C]">
              運営チャンネル <strong className="text-[#24201C]">HoopPick│フープピック</strong> の人気ショート動画（クリックでその場で再生）
            </p>
            <a
              href="https://www.youtube.com/@HoopPick-com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-[#FEF2F2] border border-[#FECACA] px-3 py-1 text-[11px] font-bold text-[#B91C1C] hover:bg-[#DC2626] hover:text-white hover:border-[#DC2626] transition-colors shrink-0"
            >
              チャンネルを見る ↗
            </a>
          </div>
        </>
      )}

      {/* 4-Column Vertical Shorts Grid (Zero-JS Lite YouTube Facade until Clicked) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-3.5">
        {FEATURED_YOUTUBE_SHORTS.map((video) => {
          const isPlaying = Boolean(playingIds[video.id]);
          const thumbUrl = `https://i.ytimg.com/vi/${video.id}/oar2.jpg`;
          const watchUrl = `https://www.youtube.com/shorts/${video.id}`;

          return (
            <div
              key={video.id}
              className={`group flex flex-col overflow-hidden rounded-xl border transition-all ${
                isDark
                  ? 'border-white/10 bg-[#0B1120] hover:border-[#F97316]/60'
                  : 'border-[#E8E3D9] bg-[#111827] hover:border-[#D93829]/70 shadow-[0_3px_12px_rgba(36,32,28,0.08)]'
              }`}
            >
              <div className="relative aspect-[9/16] w-full overflow-hidden bg-[#090D16]">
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
                    onClick={() => startPlaying(video.id)}
                    aria-label={`${video.title} を再生する`}
                    className="relative block h-full w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
                  >
                    <img
                      src={thumbUrl}
                      alt={video.title}
                      width={405}
                      height={720}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />

                    {/* Subtle dark scrim for crisp play button & bottom caption contrast */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/35"
                    />

                    {/* Top-left format pill */}
                    <span className="pointer-events-none absolute left-2 top-2 rounded-md bg-black/75 border border-white/15 px-2 py-0.5 text-[10px] font-bold text-[#FACC15] backdrop-blur-xs">
                      {video.tag}
                    </span>

                    {/* Authentic YouTube Red Play Button */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex h-11 w-14 items-center justify-center rounded-xl bg-[#FF0000]/92 text-white shadow-[0_6px_20px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:scale-110 group-hover:bg-[#FF0000]"
                    >
                      <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current ml-0.5">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </span>

                    {/* Bottom Title Strip */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 p-2.5">
                      <p className="text-[11.5px] sm:text-[12px] font-bold leading-[1.35] text-white line-clamp-2 drop-shadow">
                        {video.title}
                      </p>
                    </div>
                  </button>
                )}
              </div>

              {/* Direct YouTube Link Bar below video */}
              <a
                href={watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-between gap-1 px-2.5 py-2 text-[10.5px] font-semibold transition-colors ${
                  isDark
                    ? 'bg-[#0F172A] text-slate-300 hover:text-[#FB923C]'
                    : 'bg-[#FAF8F4] text-[#5A534A] hover:text-[#B91C1C]'
                }`}
              >
                <span className="truncate">{video.meta}</span>
                <span className="shrink-0">YouTube ↗</span>
              </a>
            </div>
          );
        })}
      </div>
    </section>
  );
}
