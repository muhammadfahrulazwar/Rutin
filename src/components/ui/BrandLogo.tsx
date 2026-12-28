import React from 'react';

export interface BrandLogoProps {
  variant?: 'light' | 'dark' | 'coral';
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: 24, text: 'text-[18px]' },
  md: { icon: 30, text: 'text-[22px]' },
  lg: { icon: 40, text: 'text-[28px]' },
} as const;

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'light',
  size = 'md',
  showWordmark = true,
  className = '',
}) => {
  const { icon, text } = SIZE_MAP[size];
  const wordmarkColor =
    variant === 'dark'
      ? 'text-[#FFFFFF]'
      : variant === 'coral'
        ? 'text-[#FF5A36]'
        : 'text-rutin-ink';

  const mintFill = variant === 'coral' ? '#FFFFFF' : '#2EC4B6';
  const peachFill = variant === 'coral' ? 'rgba(255, 255, 255, 0.58)' : '#F7A18E';
  const coralFill = variant === 'coral' ? '#FFFFFF' : '#FF5A36';

  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`} aria-label="rutin.">
      <svg width={icon} height={icon} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        {/* 45°-rotated 2x3 geometric rhythm dots matching 01-brand-identity-rutin.jpg */}
        {/* Bottom-left pair (Mint Ritme) */}
        <circle cx="8.7" cy="21.1" r="3.45" fill={mintFill} />
        <circle cx="14.9" cy="27.3" r="3.45" fill={mintFill} />
        {/* Middle diagonal pair (Soft Coral / Peach) */}
        <circle cx="14.9" cy="14.9" r="3.45" fill={peachFill} />
        <circle cx="21.1" cy="21.1" r="3.45" fill={peachFill} />
        {/* Top-right pair (Coral Utama) */}
        <circle cx="21.1" cy="8.7" r="3.45" fill={coralFill} />
        <circle cx="27.3" cy="14.9" r="3.45" fill={coralFill} />
      </svg>
      {showWordmark && (
        <span
          className={`font-display font-bold tracking-[-0.04em] leading-none ${text} ${wordmarkColor}`}
        >
          rutin<span className="text-[#FF5A36]">.</span>
        </span>
      )}
    </span>
  );
};
