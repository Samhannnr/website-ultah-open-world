import type { CSSProperties, ReactNode } from 'react';

export type PaperVariant = 'cream' | 'lined' | 'grid' | 'kraft' | 'mint' | 'pink' | 'lavender';

interface ScrapbookPaperProps {
  variant?: PaperVariant;
  stacked?: boolean;
  stitched?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

export function ScrapbookPaper({
  variant = 'cream',
  stacked = false,
  stitched = false,
  className = '',
  style,
  children,
}: ScrapbookPaperProps) {
  const classes = [
    'sb-paper',
    `sb-paper--${variant}`,
    stacked ? 'sb-paper--stacked' : '',
    stitched ? 'sb-paper--stitched' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} style={style}>
      {children}
    </div>
  );
}
