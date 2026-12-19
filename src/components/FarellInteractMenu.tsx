import { FARELL_INTERACTIONS } from '../data/farellStory';
import { gameInputBridge } from '../game/systems/InputBridge';
import { audioManager } from '../systems/AudioManager';
import type { FarellInteractionId } from '../types/game';
import { ScrapbookPaper, WashiTape } from './scrapbook';

interface FarellInteractMenuProps {
  open: boolean;
  onClose: () => void;
}

export function FarellInteractMenu({ open, onClose }: FarellInteractMenuProps) {
  if (!open) {
    return null;
  }

  const handleSelect = (actionId: FarellInteractionId) => {
    audioManager.playClick();
    onClose();
    gameInputBridge.dispatchFarellInteraction(actionId);
  };

  return (
    <div
      className="modal-backdrop sb-overlay"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Interaksi dengan Farell"
    >
      <ScrapbookPaper variant="mint" stacked className="sb-farell-menu">
        <WashiTape color="pink" rotation={-5} width={76} style={{ top: '-8px', left: '22px' }} />

        <div className="sb-farell-menu__head">
          <div className="sb-farell-menu__who">
            <img src="/assets/ui/farell-portrait.svg" alt="Farell" />
            <div>
              <div className="sb-modal__eyebrow">Companion NPC</div>
              <h2 className="sb-farell-menu__title">Bareng Farell</h2>
            </div>
          </div>
          <button
            type="button"
            className="sb-close-btn"
            onClick={onClose}
            aria-label="Tutup menu Farell"
          >
            ×
          </button>
        </div>

        <div className="sb-farell-menu__grid">
          {FARELL_INTERACTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="sb-farell-action"
              onClick={() => handleSelect(item.id)}
            >
              <span className="sb-farell-action__icon" aria-hidden="true">
                {item.icon}
              </span>
              <span className="sb-farell-action__label">{item.label}</span>
              <span className="sb-farell-action__desc">{item.description}</span>
            </button>
          ))}
        </div>
      </ScrapbookPaper>
    </div>
  );
}
