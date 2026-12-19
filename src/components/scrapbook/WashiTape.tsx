import type { CSSProperties } from 'react';

export type TapeColor = 'pink' | 'mint' | 'lavender' | 'yellow' | 'blue';

interface WashiTapeProps {
  color?: TapeColor;
  rotation?: number;
  width?: number;
  className?: string;
  style?: CSSProperties;
}

export function WashiTape({
  color = 'pink',
  rotation = -6,
  width = 72,
  className = '',
  style,
}: WashiTapeProps) {
  const mergedStyle = {
    '--tape-rot': `${rotation}deg`,
    '--tape-w': `${width}px`,
    ...style,
  } as CSSProperties;

  return (
    <span
      className={`sb-tape sb-tape--${color} ${className}`.trim()}
      style={mergedStyle}
      aria-hidden="true"
    />
  );
}
