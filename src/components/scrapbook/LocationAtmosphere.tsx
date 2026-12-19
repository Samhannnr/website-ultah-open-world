import type { CSSProperties } from 'react';

export type AtmosphereVariant = 'gallery' | 'house' | 'trail' | 'castle';

interface ParticleSpec {
  id: string;
  symbol: string;
  left: string;
  top?: string;
  delay: string;
  duration: string;
  color: string;
  size: string;
}

const ATMOSPHERE_ITEMS: Record<AtmosphereVariant, ParticleSpec[]> = {
  gallery: [
    { id: 'g1', symbol: '✦', left: '10%', top: '22%', delay: '0s', duration: '6.2s', color: '#FFE8A3', size: '0.95rem' },
    { id: 'g2', symbol: '·', left: '24%', top: '65%', delay: '1.1s', duration: '5.5s', color: '#F49AC1', size: '1.6rem' },
    { id: 'g3', symbol: '✧', left: '48%', top: '16%', delay: '0.6s', duration: '7.0s', color: '#FFE8A3', size: '1.05rem' },
    { id: 'g4', symbol: '·', left: '72%', top: '44%', delay: '1.8s', duration: '5.8s', color: '#DCD6FF', size: '1.7rem' },
    { id: 'g5', symbol: '✦', left: '86%', top: '28%', delay: '2.3s', duration: '6.4s', color: '#FFE8A3', size: '0.9rem' },
    { id: 'g6', symbol: '📷', left: '91%', top: '72%', delay: '1.4s', duration: '7.4s', color: '#F49AC1', size: '0.85rem' },
  ],
  house: [
    { id: 'h1', symbol: '✦', left: '12%', top: '24%', delay: '0s', duration: '5.4s', color: '#FFE8A3', size: '1.05rem' },
    { id: 'h2', symbol: '♥', left: '28%', top: '74%', delay: '1.0s', duration: '6.2s', color: '#F49AC1', size: '0.95rem' },
    { id: 'h3', symbol: '✧', left: '54%', top: '18%', delay: '0.4s', duration: '5.9s', color: '#FFE8A3', size: '1.1rem' },
    { id: 'h4', symbol: '✿', left: '78%', top: '64%', delay: '1.9s', duration: '6.6s', color: '#BFE8CF', size: '1rem' },
    { id: 'h5', symbol: '✦', left: '88%', top: '26%', delay: '1.2s', duration: '5.2s', color: '#FFE8A3', size: '0.95rem' },
  ],
  trail: [
    { id: 't1', symbol: '🍃', left: '14%', delay: '0s', duration: '7.6s', color: '#BFE8CF', size: '1rem' },
    { id: 't2', symbol: '✦', left: '32%', top: '52%', delay: '0.9s', duration: '4.8s', color: '#FFE8A3', size: '0.95rem' },
    { id: 't3', symbol: '🌸', left: '55%', delay: '1.7s', duration: '8.2s', color: '#FFD6E7', size: '0.95rem' },
    { id: 't4', symbol: '✦', left: '70%', top: '34%', delay: '0.5s', duration: '5.2s', color: '#FFE8A3', size: '1.05rem' },
    { id: 't5', symbol: '🍃', left: '85%', delay: '2.4s', duration: '7.9s', color: '#BFE8CF', size: '0.95rem' },
    { id: 't6', symbol: '✦', left: '44%', top: '72%', delay: '1.5s', duration: '4.6s', color: '#DCD6FF', size: '0.9rem' },
  ],
  castle: [
    { id: 'c1', symbol: '🎉', left: '9%', delay: '0s', duration: '6.5s', color: '#F49AC1', size: '1rem' },
    { id: 'c2', symbol: '★', left: '22%', top: '26%', delay: '0.5s', duration: '4.2s', color: '#FFE8A3', size: '1.1rem' },
    { id: 'c3', symbol: '🎈', left: '38%', delay: '1.1s', duration: '7.8s', color: '#FFD6E7', size: '1.15rem' },
    { id: 'c4', symbol: '🎀', left: '62%', delay: '1.9s', duration: '7.1s', color: '#DCD6FF', size: '1rem' },
    { id: 'c5', symbol: '★', left: '76%', top: '22%', delay: '0.8s', duration: '4.5s', color: '#FFE8A3', size: '1.05rem' },
    { id: 'c6', symbol: '🎈', left: '88%', delay: '2.2s', duration: '7.5s', color: '#CDEBFF', size: '1.1rem' },
    { id: 'c7', symbol: '✨', left: '50%', top: '14%', delay: '1.4s', duration: '4.9s', color: '#FFE8A3', size: '1rem' },
  ],
};

interface LocationAtmosphereProps {
  variant: AtmosphereVariant;
}

/**
 * Lightweight, reduced-motion-aware atmospheric particle layer tailored to each
 * of Dirra's interior/story locations.
 */
export function LocationAtmosphere({ variant }: LocationAtmosphereProps) {
  const items = ATMOSPHERE_ITEMS[variant];

  return (
    <div className={`sb-atmosphere sb-atmosphere--${variant}`} aria-hidden="true">
      {items.map((item) => {
        const style: CSSProperties = {
          left: item.left,
          top: item.top,
          animationDelay: item.delay,
          animationDuration: item.duration,
          color: item.color,
          fontSize: item.size,
        };
        const isFalling = variant === 'trail' && (item.symbol === '🍃' || item.symbol === '🌸');
        const isRising = variant === 'castle' && item.symbol === '🎈';
        const modeClass = isFalling
          ? 'sb-atmo-item--fall'
          : isRising
            ? 'sb-atmo-item--rise'
            : 'sb-atmo-item--float';

        return (
          <span key={item.id} className={`sb-atmo-item ${modeClass}`} style={style}>
            {item.symbol}
          </span>
        );
      })}
    </div>
  );
}
