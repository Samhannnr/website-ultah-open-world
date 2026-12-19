import type { ReactNode } from 'react';
import { ScrapbookPaper, type PaperVariant } from './ScrapbookPaper';
import { WashiTape, type TapeColor } from './WashiTape';

interface ScrapbookModalProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  paperVariant?: PaperVariant;
  tapeColor?: TapeColor;
  maxWidth?: number;
  onClose: () => void;
  closeLabel?: string;
  headerExtra?: ReactNode;
  children: ReactNode;
}

export function ScrapbookModal({
  title,
  subtitle,
  eyebrow,
  paperVariant = 'cream',
  tapeColor = 'pink',
  maxWidth = 920,
  onClose,
  closeLabel = 'Tutup halaman',
  headerExtra,
  children,
}: ScrapbookModalProps) {
  return (
    <div
      className="sb-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <ScrapbookPaper
        variant={paperVariant}
        stacked
        className="sb-modal"
        style={{ width: `min(${maxWidth}px, 100%)` }}
      >
        <WashiTape
          color={tapeColor}
          rotation={-5}
          width={92}
          style={{ top: '-8px', left: '28px' }}
        />
        <WashiTape
          color={tapeColor === 'pink' ? 'mint' : 'pink'}
          rotation={6}
          width={86}
          style={{ top: '-7px', right: '62px' }}
        />

        <div className="sb-modal__header">
          <div>
            {eyebrow ? <div className="sb-modal__eyebrow">{eyebrow}</div> : null}
            <h2 className="sb-modal__title">{title}</h2>
            {subtitle ? <p className="sb-modal__subtitle">{subtitle}</p> : null}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {headerExtra}
            <button
              type="button"
              className="sb-close-btn"
              onClick={onClose}
              aria-label={closeLabel}
            >
              ×
            </button>
          </div>
        </div>

        <div className="sb-modal__scroll">{children}</div>
      </ScrapbookPaper>
    </div>
  );
}
