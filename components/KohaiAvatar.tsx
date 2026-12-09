import React from 'react';

interface KohaiAvatarProps {
  size?: number;
  className?: string;
}

/**
 * 「不細工ハーフ後輩」のキャラクターSVGアイコン（権利クリア・軽量インラインSVG）
 */
export function KohaiAvatar({ size = 56, className = '' }: KohaiAvatarProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="不細工ハーフ後輩"
      className={className}
    >
      <circle cx="40" cy="40" r="38" fill="#F3E9DB" stroke="#2A1217" strokeWidth="3" />
      {/* Jacket & collar */}
      <path d="M16 74C18 60 28 55 40 55C52 55 62 60 64 74" fill="#1E3A8A" />
      <path d="M33 55L40 65L47 55" fill="#FAF7F2" />
      <path d="M38.5 60L40 69L41.5 60Z" fill="#93C73E" />
      {/* Messy curly hair */}
      <path
        d="M21 36C19 22 28 13 40 13C52 13 61 21 59 35C56 26 50 22 40 23C30 22 24 27 21 36Z"
        fill="#3C1E14"
      />
      {/* Ears & face */}
      <circle cx="22" cy="39" r="4.5" fill="#EAC1A0" />
      <circle cx="58" cy="39" r="4.5" fill="#EAC1A0" />
      <rect x="23" y="23" width="34" height="33" rx="15" fill="#F1C9A8" />
      {/* Thick eyebrows */}
      <path d="M27 33L35 34.5" stroke="#2A1217" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M45 34.5L53 33" stroke="#2A1217" strokeWidth="2.8" strokeLinecap="round" />
      {/* Glasses */}
      <rect x="25.5" y="36" width="12" height="8.5" rx="3" fill="#FFFFFF" fillOpacity="0.55" stroke="#2A1217" strokeWidth="2.2" />
      <rect x="42.5" y="36" width="12" height="8.5" rx="3" fill="#FFFFFF" fillOpacity="0.55" stroke="#2A1217" strokeWidth="2.2" />
      <path d="M37.5 40H42.5" stroke="#2A1217" strokeWidth="2.2" />
      {/* Sharp deadpan eyes */}
      <circle cx="31.5" cy="40.3" r="1.8" fill="#2A1217" />
      <circle cx="48.5" cy="40.3" r="1.8" fill="#2A1217" />
      {/* Distinct nose & wry honest grin */}
      <path d="M40 41V46L38 47" stroke="#A66D4F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M34 50.5C37 52.5 43.5 52 46.5 49.5" stroke="#2A1217" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
