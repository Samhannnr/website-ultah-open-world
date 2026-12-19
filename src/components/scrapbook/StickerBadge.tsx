import type { CSSProperties, ReactNode } from 'react';

export type StickerIcon =
  | 'heart'
  | 'star'
  | 'flower'
  | 'sparkle'
  | 'camera'
  | 'note'
  | 'letter'
  | 'cake';

export type StickerTone = 'pink' | 'mint' | 'yellow' | 'lavender';

interface StickerBadgeProps {
  icon?: StickerIcon;
  tone?: StickerTone;
  label?: string;
  rotation?: number;
  motion?: 'none' | 'float' | 'pop';
  className?: string;
  children?: ReactNode;
}

function renderStickerGlyph(icon: StickerIcon) {
  switch (icon) {
    case 'heart':
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 20.5s-7.5-4.7-9.2-9.2C1.6 8 3.6 4.8 7 4.8c2 0 3.7 1.1 5 2.7 1.3-1.6 3-2.7 5-2.7 3.4 0 5.4 3.2 4.2 6.5-1.7 4.5-9.2 9.2-9.2 9.2z"
            fill="#F49AC1"
            stroke="#493B59"
            strokeWidth="1.8"
          />
        </svg>
      );
    case 'star':
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 3l2.6 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.7 19.8l1.1-6.1-4.5-4.3 6.1-.8z"
            fill="#FFE8A3"
            stroke="#493B59"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'flower':
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="6" r="3.4" fill="#FFD6E7" stroke="#493B59" strokeWidth="1.5" />
          <circle cx="17.5" cy="10.2" r="3.4" fill="#FFD6E7" stroke="#493B59" strokeWidth="1.5" />
          <circle cx="15.4" cy="16.8" r="3.4" fill="#FFD6E7" stroke="#493B59" strokeWidth="1.5" />
          <circle cx="8.6" cy="16.8" r="3.4" fill="#FFD6E7" stroke="#493B59" strokeWidth="1.5" />
          <circle cx="6.5" cy="10.2" r="3.4" fill="#FFD6E7" stroke="#493B59" strokeWidth="1.5" />
          <circle cx="12" cy="12" r="3.2" fill="#FFE8A3" stroke="#493B59" strokeWidth="1.5" />
        </svg>
      );
    case 'camera':
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="7" width="18" height="12" rx="3" fill="#CDEBFF" stroke="#493B59" strokeWidth="1.8" />
          <path d="M8 7l1.5-2.5h5L16 7" fill="#DCD6FF" stroke="#493B59" strokeWidth="1.6" />
          <circle cx="12" cy="13" r="3.2" fill="#FFF8ED" stroke="#493B59" strokeWidth="1.6" />
        </svg>
      );
    case 'note':
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M5 4h14v11l-5 5H5z"
            fill="#FFE8A3"
            stroke="#493B59"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M14 20v-5h5" fill="none" stroke="#493B59" strokeWidth="1.6" />
        </svg>
      );
    case 'letter':
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2.5" fill="#FFF8ED" stroke="#493B59" strokeWidth="1.8" />
          <path d="M3.5 6.5L12 13l8.5-6.5" fill="none" stroke="#F49AC1" strokeWidth="2" />
        </svg>
      );
    case 'cake':
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="11" width="16" height="9" rx="2" fill="#FFD6E7" stroke="#493B59" strokeWidth="1.8" />
          <path d="M12 6v4" stroke="#493B59" strokeWidth="1.8" />
          <circle cx="12" cy="4.2" r="1.6" fill="#FFE8A3" stroke="#493B59" strokeWidth="1.2" />
        </svg>
      );
    default:
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 3l1.9 5.9L20 11l-6.1 2.1L12 19l-1.9-5.9L4 11l6.1-2.1z"
            fill="#BFE8CF"
            stroke="#493B59"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export function StickerBadge({
  icon = 'sparkle',
  tone = 'pink',
  label,
  rotation = 0,
  motion = 'none',
  className = '',
  children,
}: StickerBadgeProps) {
  const style = { '--sticker-rot': `${rotation}deg` } as CSSProperties;
  const classes = [
    'sb-sticker',
    `sb-sticker--${tone}`,
    motion !== 'none' ? `sb-sticker--${motion}` : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes} style={style}>
      {renderStickerGlyph(icon)}
      {label ? <span>{label}</span> : null}
      {children}
    </span>
  );
}
