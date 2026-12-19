import type { CSSProperties } from 'react';
import { WashiTape, type TapeColor } from './WashiTape';

interface PolaroidCardProps {
  src?: string;
  alt: string;
  title: string;
  dateLabel?: string;
  tintColor?: string;
  viewed?: boolean;
  active?: boolean;
  rotation?: number;
  tapeColor?: TapeColor;
  onClick: () => void;
}

export function PolaroidCard({
  src,
  alt,
  title,
  dateLabel,
  tintColor = '#FFD6E7',
  viewed = false,
  active = false,
  rotation = -2,
  tapeColor = 'pink',
  onClick,
}: PolaroidCardProps) {
  const style = { '--polaroid-rot': `${rotation}deg` } as CSSProperties;

  return (
    <button
      type="button"
      className={`sb-polaroid ${active ? 'sb-polaroid--active' : ''}`}
      style={style}
      onClick={onClick}
    >
      <WashiTape
        color={tapeColor}
        rotation={rotation < 0 ? 7 : -7}
        width={58}
        style={{
          top: '-9px',
          left: '50%',
          transform: `translateX(-50%) rotate(${rotation < 0 ? 7 : -7}deg)`,
        }}
      />
      <div className="sb-polaroid__photo-wrap" style={{ backgroundColor: tintColor }}>
        {src ? (
          <img src={src} alt={alt} loading="lazy" />
        ) : (
          <div className="sb-polaroid__placeholder">
            <span className="sb-polaroid__placeholder-cam" aria-hidden="true">
              ✿
            </span>
            <span className="sb-polaroid__placeholder-tag">{dateLabel ?? 'Memory'}</span>
          </div>
        )}
        {viewed ? <span className="sb-polaroid__stamp">✓ Dilihat</span> : null}
      </div>
      <div className="sb-polaroid__footer">
        <span className="sb-polaroid__title">{title}</span>
        {dateLabel ? <span className="sb-polaroid__date">{dateLabel}</span> : null}
      </div>
    </button>
  );
}
