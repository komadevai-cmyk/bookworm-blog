import React from 'react';

interface KohaiAvatarProps {
  size?: number;
  className?: string;
}

/**
 * 「不細工ハーフ後輩」の公式ネコちゃんアイコン
 */
export function KohaiAvatar({ size = 56, className = '' }: KohaiAvatarProps) {
  return (
    <img
      src="/blog/images/kohai-cat.png?v=2"
      alt="不細工ハーフ後輩"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`rounded-full object-cover border-2 border-[#E6DFD3] bg-[#F4EFE6] shadow-[0_2px_8px_rgba(36,32,28,0.08)] shrink-0 ${className}`}
    />
  );
}
