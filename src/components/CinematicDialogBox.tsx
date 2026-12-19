import { useEffect, useState } from 'react';
import { gameInputBridge, type CinematicViewState } from '../game/systems/InputBridge';
import { ScrapbookPaper, WashiTape } from './scrapbook';

const EMOTION_BADGE: Record<string, string> = {
  calm: 'Tenang',
  thinking: 'Melamun',
  surprised: 'Kaget!',
  happy: 'Senang ♥',
  talk: 'Menyapa',
  shy: 'Tersipu',
};

export function CinematicDialogBox() {
  const [state, setState] = useState<CinematicViewState>({
    active: false,
    line: null,
    stepIndex: 0,
    totalSteps: 0,
    canAdvance: true,
  });

  useEffect(() => {
    return gameInputBridge.subscribeCinematic(setState);
  }, []);

  useEffect(() => {
    if (!state.active) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        gameInputBridge.advanceCinematic();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.active]);

  if (!state.active || !state.line) {
    return null;
  }

  const { line, stepIndex, totalSteps, canAdvance } = state;
  const isNarasi = line.speaker === 'Narasi';
  const portraitSrc =
    line.speaker === 'Farell'
      ? '/assets/ui/farell-portrait.svg'
      : line.speaker === 'Dirra'
        ? '/assets/ui/dirra-portrait.svg'
        : null;

  return (
    <>
      <div className="sb-cinematic-bars" aria-hidden="true">
        <div className="sb-cinematic-bar sb-cinematic-bar--top" />
        <div className="sb-cinematic-bar sb-cinematic-bar--bottom" />
      </div>

      <div
        className="sb-cinematic-wrap"
        onPointerDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-live="polite"
        aria-label="Cerita Gazebo"
      >
        <ScrapbookPaper
          variant={line.speaker === 'Farell' ? 'mint' : isNarasi ? 'kraft' : 'cream'}
          stacked
          className="sb-cinematic-card"
        >
          <WashiTape
            color={line.speaker === 'Farell' ? 'mint' : 'pink'}
            rotation={-4}
            width={76}
            style={{ top: '-8px', left: '22px' }}
          />

          <div className="sb-cinematic-card__row" key={`row-${line.id}`}>
            {portraitSrc ? (
              <div className="sb-cinematic-portrait sb-cinematic-portrait--pop">
                <img src={portraitSrc} alt={line.speaker} />
              </div>
            ) : (
              <div className="sb-cinematic-portrait sb-cinematic-portrait--narasi sb-cinematic-portrait--pop" aria-hidden="true">
                ✿
              </div>
            )}

            <div className="sb-cinematic-card__body">
              <div className="sb-cinematic-card__meta">
                <span className="sb-ticket sb-speaker-badge">{line.speaker}</span>
                {!isNarasi ? (
                  <span className="sb-stamp">{EMOTION_BADGE[line.emotion] ?? 'Story'}</span>
                ) : null}
                <span className="sb-cinematic-progress">
                  {stepIndex + 1}/{totalSteps}
                </span>
              </div>
              <p
                key={line.id}
                className={`sb-cinematic-text sb-dialog-reveal ${isNarasi ? 'sb-cinematic-text--narasi' : ''}`}
              >
                {line.text}
              </p>
            </div>
          </div>

          <div className="sb-cinematic-card__actions">
            <button
              type="button"
              className="sb-btn sb-btn--pink"
              disabled={!canAdvance}
              onClick={() => gameInputBridge.advanceCinematic()}
            >
              {!canAdvance ? (
                'Farell berjalan mendekat...'
              ) : stepIndex + 1 >= totalSteps ? (
                'Mulai Jelajah Bersama ✨'
              ) : (
                <>
                  <span>Lanjut</span>
                  <span className="sb-continue-dot" aria-hidden="true">▸</span>
                </>
              )}
            </button>
          </div>
        </ScrapbookPaper>
      </div>
    </>
  );
}
