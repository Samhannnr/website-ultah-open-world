import { useState } from 'react';
import {
  LocationAtmosphere,
  ScrapbookModal,
  ScrapbookPaper,
  StickerBadge,
  WashiTape,
} from '../components/scrapbook';
import { MEMORY_TRAIL_STOPS } from '../data/birthdayContent';
import { audioManager } from '../systems/AudioManager';
import { progressManager } from '../systems/ProgressManager';
import type { GameProgressState } from '../types/game';

interface MemoryTrailPageProps {
  progress: GameProgressState;
  onClose: () => void;
}

/**
 * Scene 5 — The Memory Trail ("Pages From Our Story"):
 * Interactive multi-page storybook spread with sequential discovery,
 * bookmark tabs, pressed-flower stamps, and animated page turns.
 */
export function MemoryTrailPage({ progress, onClose }: MemoryTrailPageProps) {
  const discoveredIds = progress.completedItems.memory_trail ?? [];
  const isCompleted = progress.locations.memory_trail === 'completed';

  const nextStopIndex = Math.min(discoveredIds.length, MEMORY_TRAIL_STOPS.length - 1);
  const [pageIndex, setPageIndex] = useState<number>(() =>
    Math.min(discoveredIds.length, MEMORY_TRAIL_STOPS.length - 1),
  );
  const [pageTurnKey, setPageTurnKey] = useState(0);

  const activeStop = MEMORY_TRAIL_STOPS[pageIndex] ?? MEMORY_TRAIL_STOPS[0];
  const isDiscovered = discoveredIds.includes(activeStop.id);
  const isReachable = isDiscovered || pageIndex <= nextStopIndex;

  const goToPage = (idx: number) => {
    audioManager.playClick();
    setPageIndex(idx);
    setPageTurnKey((k) => k + 1);
  };

  const handleDiscoverStop = (stopId: string) => {
    audioManager.playInteract();
    progressManager.recordCompletedItem('memory_trail', stopId);
    setPageTurnKey((k) => k + 1);

    const nextCount = discoveredIds.includes(stopId)
      ? discoveredIds.length
      : discoveredIds.length + 1;
    if (nextCount >= MEMORY_TRAIL_STOPS.length && !isCompleted) {
      audioManager.playCelebration();
      progressManager.completeLocation('memory_trail');
    }
  };

  const handleBack = () => {
    audioManager.playClick();
    progressManager.returnToWorld();
    onClose();
  };

  return (
    <ScrapbookModal
      eyebrow="Scene 5 · Pages From Our Story"
      title={`The Memory Trail (${discoveredIds.length}/${MEMORY_TRAIL_STOPS.length})`}
      subtitle={
        isCompleted
          ? 'Semua halaman ceritanya udah kebuka — sekarang Birthday Castle siap dikunjungi! ★'
          : 'Buka halamannya pelan-pelan satu per satu buat menuju Birthday Castle.'
      }
      paperVariant="cream"
      tapeColor="yellow"
      maxWidth={920}
      onClose={handleBack}
      headerExtra={
        <StickerBadge
          icon="flower"
          tone={isCompleted ? 'mint' : 'lavender'}
          label={`Hal ${pageIndex + 1}/${MEMORY_TRAIL_STOPS.length}`}
          rotation={2}
        />
      }
    >
      {/* Storybook chapter ribbon tabs */}
      <LocationAtmosphere variant="trail" />
      <nav className="sb-book-tabs" aria-label="Memory trail chapters">
        {MEMORY_TRAIL_STOPS.map((stop, idx) => {
          const done = discoveredIds.includes(stop.id);
          const reachable = done || idx <= nextStopIndex;
          const active = idx === pageIndex;
          return (
            <button
              key={stop.id}
              type="button"
              className={`sb-book-tab ${active ? 'sb-book-tab--active' : ''} ${
                done ? 'sb-book-tab--done' : !reachable ? 'sb-book-tab--locked' : ''
              }`}
              onClick={() => goToPage(idx)}
            >
              <span>{done ? '★' : reachable ? `#${stop.order}` : '🔒'}</span>
              <span>{stop.title}</span>
            </button>
          );
        })}
      </nav>

      {/* Open book two-page spread */}
      <div key={pageTurnKey} className="sb-book-spread">
        <ScrapbookPaper variant="pink" className="sb-book-page sb-book-page--left">
          <WashiTape color="mint" rotation={-8} width={68} style={{ top: '-8px', left: '18px' }} />
          <div className="sb-book-page__stamp-row">
            <span className="sb-ticket">Bab #{activeStop.order}</span>
            <span className={`sb-stamp ${isDiscovered ? 'sb-stamp--mint' : ''}`}>
              {isDiscovered ? 'VISITED ★' : isReachable ? 'READY ✿' : 'LOCKED'}
            </span>
          </div>
          <div className="sb-book-page__emblem" aria-hidden="true">
            {isDiscovered ? '🌸' : isReachable ? '🌿' : '🔒'}
          </div>
          <div className="sb-book-page__landmark">{activeStop.landmark}</div>
          <h3 className="sb-book-page__title">{activeStop.title}</h3>
        </ScrapbookPaper>

        <ScrapbookPaper variant="lined" className="sb-book-page sb-book-page--right">
          <WashiTape color="yellow" rotation={6} width={66} style={{ top: '-8px', right: '22px' }} />
          <div className="sb-book-page__kicker">Catatan Penjelajah</div>

          {isDiscovered ? (
            <p className="sb-book-page__narrative">{activeStop.narrative}</p>
          ) : isReachable ? (
            <div className="sb-book-page__prompt">
              <p>Halaman ini udah siap buat kamu buka.</p>
              <button
                type="button"
                className="sb-btn sb-btn--pink"
                onClick={() => handleDiscoverStop(activeStop.id)}
              >
                Buka Halaman #{activeStop.order} ✨
              </button>
            </div>
          ) : (
            <div className="sb-book-page__prompt">
              <p>Buka halaman sebelumnya dulu ya, biar ceritanya urut.</p>
            </div>
          )}

          <div className="sb-book-page__footer">
            <button
              type="button"
              className="sb-btn sb-btn--cream"
              disabled={pageIndex === 0}
              onClick={() => goToPage(Math.max(0, pageIndex - 1))}
            >
              ← Halaman Lalu
            </button>
            <button
              type="button"
              className="sb-btn sb-btn--mint"
              disabled={pageIndex >= MEMORY_TRAIL_STOPS.length - 1}
              onClick={() => goToPage(Math.min(MEMORY_TRAIL_STOPS.length - 1, pageIndex + 1))}
            >
              Halaman Berikut →
            </button>
          </div>
        </ScrapbookPaper>
      </div>

      {isCompleted && (
        <ScrapbookPaper variant="mint" className="sb-completion-ticket">
          <div className="sb-completion-ticket__text">
            <span className="sb-stamp sb-stamp--mint">ALL PAGES ★</span>
            <span>Seluruh Memory Trail selesai! Birthday Castle di sebelah utara sudah terbuka.</span>
          </div>
          <button type="button" className="sb-btn sb-btn--pink" onClick={handleBack}>
            Menuju Birthday Castle 🏰
          </button>
        </ScrapbookPaper>
      )}
    </ScrapbookModal>
  );
}
