import { useState } from 'react';
import { ScrapbookPaper, StickerBadge, WashiTape } from '../components/scrapbook';
import { PROJECT_META } from '../data/worldConfig';
import { audioManager } from '../systems/AudioManager';
import { enterFullscreenAndLandscape } from '../systems/FullscreenHelper';

interface InvitationScreenProps {
  onOpenWorld: () => void;
}

/**
 * Scene 1 — The Secret Invitation:
 * Tactile scrapbook desk invitation with layered paper, washi tape, postage stamp,
 * interactive wax seal, opening envelope flap + rising letter card.
 * Audio starts strictly after the user's first interaction.
 */
export function InvitationScreen({ onOpenWorld }: InvitationScreenProps) {
  const [opening, setOpening] = useState(false);

  const handleOpen = () => {
    if (opening) {
      return;
    }
    setOpening(true);
    audioManager.startOnFirstInteraction();
    if (window.innerWidth <= 1024) {
      void enterFullscreenAndLandscape();
    }
    window.setTimeout(() => {
      onOpenWorld();
    }, 760);
  };

  return (
    <section
      className={`invitation-screen sb-invite-bg ${opening ? 'invitation-screen--opening' : ''}`}
      aria-label="Birthday Invitation"
    >
      <div className="invitation-sparkles" aria-hidden="true">
        <StickerBadge icon="flower" tone="pink" rotation={-12} motion="float" className="sb-invite-float sb-invite-float--1" />
        <StickerBadge icon="star" tone="yellow" rotation={10} motion="float" className="sb-invite-float sb-invite-float--2" />
        <StickerBadge icon="heart" tone="lavender" rotation={-8} motion="float" className="sb-invite-float sb-invite-float--3" />
        <StickerBadge icon="sparkle" tone="mint" rotation={14} motion="float" className="sb-invite-float sb-invite-float--4" />
      </div>

      <ScrapbookPaper variant="cream" stacked stitched className="sb-invite-card">
        <WashiTape color="pink" rotation={-11} width={88} style={{ top: '-10px', left: '22px' }} />
        <WashiTape color="mint" rotation={9} width={82} style={{ top: '-8px', right: '26px' }} />

        <div className="sb-invite-toprow">
          <span className="sb-ticket">
            <span>Chapter 01</span>
            <span>·</span>
            <span>{PROJECT_META.title}</span>
          </span>
          <span className="sb-stamp" aria-hidden="true">
            SPECIAL EDITION ✿
          </span>
        </div>

        <button
          type="button"
          className={`sb-envelope ${opening ? 'sb-envelope--open' : ''}`}
          onClick={handleOpen}
          aria-label="Buka amplop undangan rahasia"
        >
          <span className="sb-envelope__back" />
          <span className="sb-envelope__card">
            <span className="sb-envelope__card-eyebrow">Made Just For</span>
            <span className="sb-envelope__card-to">{PROJECT_META.characterName}</span>
            <span className="sb-envelope__card-note">dunia kecil buat kamu ♥</span>
          </span>
          <span className="sb-envelope__pocket" />
          <span className="sb-envelope__flap" />
          <span className="sb-envelope__seal" aria-hidden="true">
            ♥
          </span>
        </button>

        <h1 className="invitation-quote sb-invite-quote">
          &ldquo;Psst... someone made a little world for you.&rdquo;
        </h1>
        <p className="invitation-tagline sb-handnote">{PROJECT_META.tagline}</p>

        <div className="sb-invite-actions">
          <button type="button" className="sb-btn sb-btn--pink sb-invite-cta" onClick={handleOpen}>
            <span>Open My Little World</span>
            <span aria-hidden="true">✉✨</span>
          </button>
          <span className="sb-invite-hint">
            Ketuk segel hatinya atau tombol di bawah buat buka, ya.
          </span>
        </div>
      </ScrapbookPaper>
    </section>
  );
}
