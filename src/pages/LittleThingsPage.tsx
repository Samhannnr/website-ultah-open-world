import {
  LocationAtmosphere,
  ScrapbookModal,
  ScrapbookPaper,
  StickerBadge,
  StickyNote,
  type StickyTone,
} from '../components/scrapbook';
import { LITTLE_THINGS_CARDS } from '../data/birthdayContent';
import { audioManager } from '../systems/AudioManager';
import { progressManager } from '../systems/ProgressManager';
import type { GameProgressState } from '../types/game';

interface LittleThingsPageProps {
  progress: GameProgressState;
  onClose: () => void;
}

const NOTE_TONES: StickyTone[] = ['pink', 'mint', 'yellow', 'lavender', 'blue'];
const NOTE_ROTATIONS = [-2.4, 1.8, -1.3, 2.5, -2.0, 1.4];

/**
 * Scene 4 — Little Things About You ("Little Notes About You"):
 * Tactile sticky notes pinned inside the cozy cottage board.
 */
export function LittleThingsPage({ progress, onClose }: LittleThingsPageProps) {
  const openedIds = progress.completedItems.little_things_house ?? [];
  const isCompleted = progress.locations.little_things_house === 'completed';

  const handleOpenCard = (cardId: string) => {
    audioManager.playInteract();
    progressManager.recordCompletedItem('little_things_house', cardId);

    const nextCount = openedIds.includes(cardId) ? openedIds.length : openedIds.length + 1;
    if (nextCount >= LITTLE_THINGS_CARDS.length && !isCompleted) {
      audioManager.playCelebration();
      progressManager.completeLocation('little_things_house');
    }
  };

  const handleBack = () => {
    audioManager.playClick();
    progressManager.returnToWorld();
    onClose();
  };

  return (
    <ScrapbookModal
      eyebrow="Scene 4 · Little Notes About You"
      title={`Little Things House (${openedIds.length}/${LITTLE_THINGS_CARDS.length})`}
      subtitle={
        isCompleted
          ? 'Semua catatannya udah kamu baca — Memory Trail udah kebuka! ★'
          : 'Ketuk satu-satu catatan tempelnya, ada hal-hal kecil tentang kamu di sini.'
      }
      paperVariant="kraft"
      tapeColor="mint"
      maxWidth={920}
      onClose={handleBack}
      headerExtra={
        <StickerBadge
          icon="note"
          tone={isCompleted ? 'mint' : 'yellow'}
          label={`${openedIds.length}/${LITTLE_THINGS_CARDS.length} note`}
          rotation={-3}
        />
      }
    >
      <LocationAtmosphere variant="house" />
      <div className="sb-notes-board">
        {LITTLE_THINGS_CARDS.map((card, idx) => {
          const opened = openedIds.includes(card.id);
          return (
            <StickyNote
              key={card.id}
              tone={NOTE_TONES[idx % NOTE_TONES.length]}
              rotation={NOTE_ROTATIONS[idx % NOTE_ROTATIONS.length]}
              revealed={opened}
              onClick={() => handleOpenCard(card.id)}
              className="sb-little-note"
            >
              <div className="sb-little-note__top">
                <span className="sb-ticket">{card.category}</span>
                {opened ? <span className="sb-stamp sb-stamp--mint">READ ♥</span> : null}
              </div>

              <h3 className="sb-little-note__title">{card.title}</h3>

              {opened ? (
                <p className="sb-little-note__body">{card.placeholderNote}</p>
              ) : (
                <div className="sb-little-note__sealed">
                  <span>Ketuk sticky note untuk membuka ♥</span>
                </div>
              )}
            </StickyNote>
          );
        })}
      </div>

      {isCompleted && (
        <ScrapbookPaper variant="mint" className="sb-completion-ticket">
          <div className="sb-completion-ticket__text">
            <span className="sb-stamp sb-stamp--mint">UNLOCKED ★</span>
            <span>Semua catatan Little Things terbuka! Gerbang Memory Trail siap dijelajahi.</span>
          </div>
          <button type="button" className="sb-btn sb-btn--mint" onClick={handleBack}>
            Lanjut ke Memory Trail ✨
          </button>
        </ScrapbookPaper>
      )}
    </ScrapbookModal>
  );
}
