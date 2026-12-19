import type { DialogPayload } from '../types/game';
import { ScrapbookPaper, WashiTape } from './scrapbook';

interface DialogModalProps {
  dialog: DialogPayload | null;
  onClose: () => void;
}

export function DialogModal({ dialog, onClose }: DialogModalProps) {
  if (!dialog) {
    return null;
  }

  const handleConfirm = () => {
    dialog.onConfirm?.();
    onClose();
  };

  const tonePaper =
    dialog.tone === 'celebrate' ? 'mint' : dialog.tone === 'locked' ? 'lavender' : 'lined';

  return (
    <div
      className="modal-backdrop sb-overlay"
      onPointerDown={(e) => e.stopPropagation()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
    >
      <ScrapbookPaper
        variant={tonePaper}
        stacked
        className={`dialog-card sb-dialog-card dialog-card--${dialog.tone ?? 'info'}`}
      >
        <WashiTape
          color={dialog.tone === 'celebrate' ? 'mint' : dialog.tone === 'locked' ? 'lavender' : 'pink'}
          rotation={-5}
          width={76}
          style={{ top: '-8px', left: '24px' }}
        />

        {dialog.speaker && <div className="dialog-card__speaker sb-speaker-badge">{dialog.speaker}</div>}
        <h2 id="dialog-title" className="dialog-card__title sb-dialog-reveal">
          {dialog.title}
        </h2>
        <p className="dialog-card__body sb-dialog-reveal sb-dialog-reveal--delay">{dialog.body}</p>
        <div className="dialog-card__actions">
          <button
            type="button"
            className={`sb-btn ${dialog.tone === 'celebrate' ? 'sb-btn--mint' : 'sb-btn--pink'}`}
            onClick={handleConfirm}
          >
            {dialog.confirmLabel ?? 'Tutup'}
          </button>
        </div>
      </ScrapbookPaper>
    </div>
  );
}
