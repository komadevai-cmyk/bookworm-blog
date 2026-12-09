import React from 'react';

interface KohaiAvatarProps {
  size?: number;
  className?: string;
}

/**
 * 「不細工ハーフ後輩」のイラストアイコン
 */
export function KohaiAvatar({ size = 56, className = '' }: KohaiAvatarProps) {
  return (
    <img
      src="/blog/images/kohai-avatar.png"
      alt="不細工ハーフ後輩"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`rounded-full object-cover border border-[#D8D4CC] bg-[#F4EFE6] shrink-0 ${className}`}
    />
  );
}
