import { useEffect, useState } from 'react';
import {
  LocationAtmosphere,
  ScrapbookModal,
  ScrapbookPaper,
  StickerBadge,
  WashiTape,
} from '../components/scrapbook';
import { BIRTHDAY_LETTER, BIRTHDAY_VIDEO } from '../data/birthdayContent';
import { PROJECT_META } from '../data/worldConfig';
import { audioManager } from '../systems/AudioManager';
import { progressManager } from '../systems/ProgressManager';
import type { GameProgressState } from '../types/game';

interface BirthdayCastlePageProps {
  progress: GameProgressState;
  onClose: () => void;
}

const CONFETTI_COLORS = ['#FFD6E7', '#BFE8CF', '#FFE8A3', '#DCD6FF', '#CDEBFF', '#F49AC1'];

/**
 * Scene 6 ("A Letter From The Heart") & Scene 7 ("The Birthday Finale"):
 * Separated into two dedicated scrapbook chapter views inside Birthday Castle:
 * 1. Scene 6: Unfoldable sealed wax-stamped birthday letter.
 * 2. Scene 7: Chibi Dirra celebration stage, interactive cake & blowable candles,
 *    confetti shower, manual HTML5 video player (never autoplays), and Free Exploration unlock.
 */
export function BirthdayCastlePage({ progress, onClose }: BirthdayCastlePageProps) {
  const completedItems = progress.completedItems.birthday_castle ?? [];
  const [candlesBlown, setCandlesBlown] = useState(() =>
    completedItems.includes('candles_blown'),
  );
  const [matchLit, setMatchLit] = useState(false);
  const [candleLit, setCandleLit] = useState<[boolean, boolean, boolean]>(() =>
    completedItems.includes('candles_blown') ? [false, false, false] : [false, false, false],
  );
  const [lightingIndex, setLightingIndex] = useState<number | null>(null);
  const [blowingActive, setBlowingActive] = useState(false);
  const [blownIndices, setBlownIndices] = useState<[boolean, boolean, boolean]>(() =>
    completedItems.includes('candles_blown') ? [true, true, true] : [false, false, false],
  );
  const [envelopeOpen, setEnvelopeOpen] = useState(() =>
    completedItems.includes('letter_opened'),
  );
  const [activeSceneTab, setActiveSceneTab] = useState<'letter' | 'celebration'>(() =>
    completedItems.includes('letter_opened') ? 'celebration' : 'letter',
  );
  const [showConfetti, setShowConfetti] = useState(false);
  const [videoMissing, setVideoMissing] = useState(false);

  const isCompleted = progress.locations.birthday_castle === 'completed';
  const litCount = candleLit.filter(Boolean).length;
  const allCandlesLit = litCount === 3;

  useEffect(() => {
    return () => {
      audioManager.setVideoPlaying(false);
    };
  }, []);

  const checkCompletion = (nextCandles: boolean, nextLetter: boolean) => {
    if (nextCandles && nextLetter && !isCompleted) {
      progressManager.completeLocation('birthday_castle');
    }
  };

  const handleOpenLetter = () => {
    audioManager.playInteract();
    setEnvelopeOpen(true);
    progressManager.recordCompletedItem('birthday_castle', 'letter_opened');
    checkCompletion(candlesBlown, true);
  };

  const handleTakeMatch = () => {
    audioManager.playInteract();
    setMatchLit(true);
  };

  const handleLightCandle = (idx: number) => {
    if (candlesBlown || blowingActive || candleLit[idx]) {
      return;
    }
    if (!matchLit) {
      audioManager.playClick();
      setMatchLit(true);
      return;
    }
    audioManager.playInteract();
    setLightingIndex(idx);
    window.setTimeout(() => {
      setCandleLit((prev) => {
        const next: [boolean, boolean, boolean] = [...prev] as [boolean, boolean, boolean];
        next[idx] = true;
        return next;
      });
      setLightingIndex(null);
    }, 240);
  };

  const handleBlowCandles = () => {
    if (blowingActive || candlesBlown || !allCandlesLit) {
      return;
    }
    setBlowingActive(true);
    setMatchLit(false);
    audioManager.playInteract();

    // Extinguish candles sequentially along the wind stream from left to right
    [0, 1, 2].forEach((idx) => {
      window.setTimeout(() => {
        setBlownIndices((prev) => {
          const next: [boolean, boolean, boolean] = [...prev] as [boolean, boolean, boolean];
          next[idx] = true;
          return next;
        });
        setCandleLit((prev) => {
          const next: [boolean, boolean, boolean] = [...prev] as [boolean, boolean, boolean];
          next[idx] = false;
          return next;
        });
      }, 280 + idx * 240);
    });

    window.setTimeout(() => {
      setBlowingActive(false);
      audioManager.playCelebration();
      setCandlesBlown(true);
      setShowConfetti(true);
      progressManager.recordCompletedItem('birthday_castle', 'candles_blown');
      checkCompletion(true, envelopeOpen);
    }, 1050);
  };

  const handleSwitchTab = (tab: 'letter' | 'celebration') => {
    audioManager.playClick();
    if (tab === 'letter') {
      audioManager.setVideoPlaying(false);
    }
    setActiveSceneTab(tab);
  };

  const handleBack = () => {
    audioManager.setVideoPlaying(false);
    audioManager.playClick();
    progressManager.returnToWorld();
    onClose();
  };

  return (
    <>
      {showConfetti && (
        <div className="confetti-layer" aria-hidden="true">
          {Array.from({ length: 40 }, (_, i) => (
            <span
              key={i}
              className={`confetti-piece ${i % 3 === 0 ? 'confetti-piece--circle' : ''}`}
              style={{
                left: `${(i * 29) % 100}%`,
                backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                animationDelay: `${(i % 8) * 0.12}s`,
                animationDuration: `${2.5 + (i % 4) * 0.45}s`,
              }}
            />
          ))}
        </div>
      )}

      <ScrapbookModal
        eyebrow={
          activeSceneTab === 'letter'
            ? 'Scene 6 · A Letter From The Heart'
            : 'Scene 7 · The Birthday Finale'
        }
        title={`Happy Birthday, ${PROJECT_META.characterName}!`}
        subtitle={`Khusus buat Dirra — ${PROJECT_META.recipientName}.`}
        paperVariant="cream"
        tapeColor="pink"
        maxWidth={920}
        onClose={handleBack}
        headerExtra={
          <StickerBadge
            icon={activeSceneTab === 'letter' ? 'letter' : 'cake'}
            tone={isCompleted ? 'mint' : 'pink'}
            label={isCompleted ? 'Celebrated ★' : 'Final Chapter'}
            rotation={-3}
          />
        }
      >
        <LocationAtmosphere variant="castle" />
        <div className="sb-castle-tabs" role="tablist" aria-label="Birthday Castle Scenes">
          <button
            type="button"
            role="tab"
            aria-selected={activeSceneTab === 'letter'}
            className={`sb-castle-tab ${activeSceneTab === 'letter' ? 'sb-castle-tab--active' : ''}`}
            onClick={() => handleSwitchTab('letter')}
          >
            <span>✉</span>
            <span>Scene 6 · A Letter for You</span>
            {envelopeOpen ? <span className="sb-castle-tab__check">✓</span> : null}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSceneTab === 'celebration'}
            className={`sb-castle-tab ${
              activeSceneTab === 'celebration' ? 'sb-castle-tab--active' : ''
            }`}
            onClick={() => handleSwitchTab('celebration')}
          >
            <span>🎂</span>
            <span>Scene 7 · Birthday Celebration</span>
            {candlesBlown ? <span className="sb-castle-tab__check">✓</span> : null}
          </button>
        </div>

        {activeSceneTab === 'letter' ? (
          <section className="sb-letter-stage" aria-label="A Letter for You">
            {!envelopeOpen ? (
              <ScrapbookPaper variant="pink" stacked className="sb-letter-sealed-card">
                <WashiTape
                  color="yellow"
                  rotation={-5}
                  width={84}
                  style={{ top: '-8px', left: '28px' }}
                />
                <button
                  type="button"
                  className="sb-seal-envelope"
                  onClick={handleOpenLetter}
                  aria-label="Buka amplop surat ulang tahun"
                >
                  <span className="sb-seal-envelope__flap" />
                  <span className="sb-seal-envelope__body" />
                  <span className="sb-seal-envelope__wax">♥</span>
                </button>
                <h3 className="sb-letter-sealed-card__title">
                  Ada Surat Kecil Buat Kamu
                </h3>
                <p className="sb-letter-sealed-card__desc">
                  Ketuk segel hatinya atau tombol di bawah buat buka suratnya, ya.
                </p>
                <button type="button" className="sb-btn sb-btn--pink" onClick={handleOpenLetter}>
                  Buka Suratnya 💌
                </button>
              </ScrapbookPaper>
            ) : (
              <ScrapbookPaper variant="lined" stacked className="sb-unfolded-letter">
                <WashiTape
                  color="mint"
                  rotation={-6}
                  width={80}
                  style={{ top: '-8px', left: '22px' }}
                />
                <WashiTape
                  color="pink"
                  rotation={5}
                  width={76}
                  style={{ top: '-8px', right: '26px' }}
                />
                <div className="sb-unfolded-letter__top">
                  <span className="sb-ticket">A Letter From The Heart</span>
                  <span className="sb-stamp">OPENED ♥</span>
                </div>
                <p className="birthday-letter__greeting">{BIRTHDAY_LETTER.greeting}</p>
                {BIRTHDAY_LETTER.paragraphs.map((para, idx) => (
                  <p key={idx} className="birthday-letter__para">
                    {para}
                  </p>
                ))}
                <p className="birthday-letter__closing">{BIRTHDAY_LETTER.closing}</p>
                <p className="birthday-letter__signature">{BIRTHDAY_LETTER.signature}</p>

                <div className="sb-letter-next-bar">
                  <button
                    type="button"
                    className="sb-btn sb-btn--mint"
                    onClick={() => handleSwitchTab('celebration')}
                  >
                    Lanjut ke Perayaan Kue & Video 🎂 →
                  </button>
                </div>
              </ScrapbookPaper>
            )}
          </section>
        ) : (
          <div className="sb-finale-stack">
            <ScrapbookPaper variant="pink" className="sb-cake-stage-card">
              <WashiTape
                color="yellow"
                rotation={-4}
                width={78}
                style={{ top: '-8px', left: '24px' }}
              />

              <div className="sb-cake-arena">
                <div
                  className={`sb-mini-dirra ${
                    candlesBlown
                      ? 'sb-mini-dirra--cheering'
                      : blowingActive
                        ? 'sb-mini-dirra--blowing'
                        : ''
                  }`}
                  aria-hidden="true"
                >
                  <img src="/assets/ui/dirra-portrait.svg" alt="" />
                  <span className="sb-mini-dirra__label">
                    {candlesBlown
                      ? 'Yeay!! 🎉'
                      : blowingActive
                        ? 'Fuuuuh~ 💨'
                        : allCandlesLit
                          ? 'Make a wish~'
                          : matchLit
                            ? `Nyalakan (${litCount}/3)`
                            : 'Ambil korek dulu~'}
                  </span>
                </div>

                {blowingActive && (
                  <div className="sb-wind-stream" aria-hidden="true">
                    <span className="sb-wind-ribbon sb-wind-ribbon--1" />
                    <span className="sb-wind-ribbon sb-wind-ribbon--2" />
                    <span className="sb-wind-ribbon sb-wind-ribbon--3" />
                    <span className="sb-wind-mote sb-wind-mote--1">✦</span>
                    <span className="sb-wind-mote sb-wind-mote--2">✿</span>
                    <span className="sb-wind-mote sb-wind-mote--3">·</span>
                  </div>
                )}

                <div className="cake-stage sb-cake-model">
                  {matchLit && !candlesBlown && !blowingActive && (
                    <div
                      className={`sb-matchstick ${
                        lightingIndex !== null ? `sb-matchstick--pos-${lightingIndex}` : ''
                      }`}
                      aria-hidden="true"
                    >
                      <span className="sb-matchstick__flame" />
                      <span className="sb-matchstick__tip" />
                      <span className="sb-matchstick__wood" />
                    </div>
                  )}

                  <div className="cake-candles">
                    {[0, 1, 2].map((idx) => {
                      const isLit = candleLit[idx];
                      const isExtinguished = blownIndices[idx] || candlesBlown;
                      return (
                        <button
                          key={idx}
                          type="button"
                          className={`cake-candle cake-candle--interactive ${
                            isLit ? 'cake-candle--lit' : ''
                          } ${blowingActive && isLit ? 'cake-candle--wind-lean' : ''}`}
                          onClick={() => handleLightCandle(idx)}
                          disabled={candlesBlown || blowingActive || isLit}
                          aria-label={
                            isLit
                              ? `Lilin ${idx + 1} sudah menyala`
                              : `Nyalakan lilin ${idx + 1} dengan korek api`
                          }
                        >
                          {isLit ? (
                            <span className="cake-flame">
                              <span className="cake-flame__glow" />
                            </span>
                          ) : isExtinguished ? (
                            <span className="cake-smoke cake-smoke--drift">~</span>
                          ) : (
                            <span className="cake-wick" />
                          )}
                          <span className="cake-candle__stick" />
                        </button>
                      );
                    })}
                  </div>
                  <div className="cake-tier cake-tier--top" />
                  <div className="cake-tier cake-tier--bottom">
                    <span className="cake-frosting">✿ ♥ ✿</span>
                  </div>
                  <div className="cake-plate" />
                </div>
              </div>

              <div className="cake-actions">
                {!candlesBlown ? (
                  <div className="sb-candle-controls">
                    {!matchLit && !allCandlesLit && (
                      <button
                        type="button"
                        className="sb-btn sb-btn--yellow"
                        onClick={handleTakeMatch}
                      >
                        Nyalakan Korek Api Kayu 🔥
                      </button>
                    )}
                    {matchLit && !allCandlesLit && (
                      <p className="sb-candle-guide">
                        Ketuk setiap sumbu lilin satu per satu untuk menyalakannya ({litCount}/3) ✨
                      </p>
                    )}
                    {allCandlesLit && (
                      <button
                        type="button"
                        className="sb-btn sb-btn--pink"
                        disabled={blowingActive}
                        onClick={handleBlowCandles}
                      >
                        {blowingActive ? 'Meniup Lilin... 💨' : 'Tiup Lilin & Mulai Perayaan 🎉'}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="cake-celebrated-msg">
                    <span>
                      ✨ Yeay! Lilinnya udah ditiup — semoga semua yang kamu doain hari ini pelan-pelan kejadian semua, ya!
                    </span>
                    <button
                      type="button"
                      className="sb-btn sb-btn--yellow"
                      onClick={() => {
                        audioManager.playCelebration();
                        setShowConfetti(true);
                      }}
                    >
                      Tabur Confetti Lagi 🎊
                    </button>
                  </div>
                )}
              </div>
            </ScrapbookPaper>

            <ScrapbookPaper variant="cream" className="sb-video-frame-card">
              <WashiTape
                color="lavender"
                rotation={4}
                width={82}
                style={{ top: '-8px', right: '26px' }}
              />
              <div className="sb-video-frame-card__head">
                <h3 className="castle-section__heading">{BIRTHDAY_VIDEO.title}</h3>
                <span className="sb-stamp">PRESS PLAY 🎬</span>
              </div>
              {!videoMissing ? (
                <video
                  className="birthday-video-player"
                  src={BIRTHDAY_VIDEO.src}
                  controls
                  playsInline
                  preload="metadata"
                  onPlay={() => audioManager.setVideoPlaying(true)}
                  onPause={() => audioManager.setVideoPlaying(false)}
                  onEnded={() => audioManager.setVideoPlaying(false)}
                  onError={() => setVideoMissing(true)}
                />
              ) : (
                <div className="video-placeholder-box">
                  <div className="video-placeholder-box__icon">🎬</div>
                  <p className="video-placeholder-box__text">{BIRTHDAY_VIDEO.helperNote}</p>
                </div>
              )}
            </ScrapbookPaper>

            {isCompleted ? (
              <ScrapbookPaper variant="mint" className="sb-completion-ticket">
                <div className="sb-completion-ticket__text">
                  <span className="sb-stamp sb-stamp--mint">FREE EXPLORATION ★</span>
                  <span>
                    Perayaan selesai! Semua 5 lokasi kini bebas dijelajahi kembali kapan saja.
                  </span>
                </div>
                <button type="button" className="sb-btn sb-btn--mint" onClick={handleBack}>
                  Jelajahi Dunia Bebas ✨
                </button>
              </ScrapbookPaper>
            ) : (
              <p className="castle-hint-footer">
                Tip: Pastikan kamu sudah membuka amplop surat di Scene 6 dan meniup lilin di Scene 7 untuk mengaktifkan Free Exploration.
              </p>
            )}
          </div>
        )}
      </ScrapbookModal>
    </>
  );
}
