import type { CSSProperties, ReactNode } from 'react';

export type StickyTone = 'yellow' | 'pink' | 'mint' | 'lavender' | 'blue';

interface StickyNoteProps {
  tone?: StickyTone;
  rotation?: number;
  revealed?: boolean;
  onClick?: () => void;
  className?: string;
  children: ReactNode;
}

export function StickyNote({
  tone = 'yellow',
  rotation = -1.5,
  revealed = false,
  onClick,
  className = '',
  children,
}: StickyNoteProps) {
  const style = { '--note-rot': `${rotation}deg` } as CSSProperties;
  const classes = [
    'sb-sticky',
    `sb-sticky--${tone}`,
    revealed ? 'sb-sticky--revealed' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (onClick) {
    return (
      <button type="button" className={classes} style={style} onClick={onClick}>
        <span className="sb-sticky__pin" aria-hidden="true" />
        {children}
      </button>
    );
  }

  return (
    <div className={classes} style={style}>
      <span className="sb-sticky__pin" aria-hidden="true" />
      {children}
    </div>
  );
}
